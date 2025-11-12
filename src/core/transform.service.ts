import fhirClient from '../core/fhir/fhir-client';
import referenceTableService from '../core/reference-tables/reference-table.service';
import { mapPatient } from '../core/mapping/patient-mapper';
import { mapEncounter } from '../core/mapping/encounter-mapper';
import { mapCondition } from '../core/mapping/condition-mapper';
import { mapObservations } from '../core/mapping/observation-mapper';
import { mergeParams, validateParams } from '../core/mapping/validation';
import xmlGenerator from '../core/xml/xml-generator';
import soapClient from '../core/soap/soap-client';
import jobService, { Job, JobStatus } from '../jobs/job.service';
import configService from '../config/config.service';
import logger from '../utils/logger';

export class TransformService {
  /**
   * Orchestrate the transformation pipeline (task 2.8.2)
   */
  async executeTransformation(job: Job): Promise<{ success: boolean; result?: string; error?: string }> {
    try {
      // 1. Extract FHIR resources via FHIR client
      logger.info(`Starting transformation for job ${job.id} with ${job.fhirResourceIds.length} resources`);
      
      // For now, let's just transform the first resource as an example
      // In a real implementation, we'd handle all resources in the job
      if (job.fhirResourceIds.length === 0) {
        throw new Error('No FHIR resources specified for transformation');
      }

      const results: any[] = [];
      let patientData = null;
      let encounterData = null;
      let conditionsData: any[] = [];
      let observationsData: any[] = [];

      for (const resourceId of job.fhirResourceIds) {
        const [resourceType, id] = resourceId.split('/');
        
        if (resourceType === 'Patient') {
          const patient = await fhirClient.getPatient(id);
          patientData = mapPatient(patient);
        } else if (resourceType === 'Encounter') {
          const encounter = await fhirClient.getEncounter(id);
          encounterData = mapEncounter(encounter);
        } else if (resourceType === 'Condition') {
          // For conditions, we need to get them differently
          const conditionsBundle = await fhirClient.getConditions(id);
          if (conditionsBundle.entry) {
            for (const entry of conditionsBundle.entry) {
              if (entry.resource && entry.resource.resourceType === 'Condition') {
                const condition = entry.resource;
                conditionsData.push(mapCondition(condition));
              }
            }
          }
        } else if (resourceType === 'Observation') {
          // For observations, we get them differently too
          const observationsBundle = await fhirClient.getObservations(id);
          if (observationsBundle.entry) {
            const observations = [];
            for (const entry of observationsBundle.entry) {
              if (entry.resource && entry.resource.resourceType === 'Observation') {
                observations.push(entry.resource);
              }
            }
            const obsData = mapObservations(observations);
            observationsData.push(obsData);
          }
        }
      }

      // 2. Transform using mappers
      logger.info(`Mapping completed for job ${job.id}`);
      
      // Combine all the mapped data
      let combinedParams = mergeParams(
        patientData || {},
        encounterData || {},
        ...conditionsData,
        ...observationsData,
        job.params || {}
      );

      // Add facility information from config
      combinedParams.Facility_Code = configService.getFacilityCode();
      combinedParams.Facility_Name = configService.getFacilityName();

      // 3. Validate required fields
      const validation = validateParams(combinedParams as any);
      if (!validation.isValid) {
        throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
      }
      
      logger.info(`Validation completed for job ${job.id}`);

      // 4. Generate XML
      const xmlPayload = xmlGenerator.generateSoapEnvelope(combinedParams as any);
      logger.info(`XML generation completed for job ${job.id}`);

      // 5. Submit to ONEISS API (or skip in test mode) (task 2.8.4)
      let result;
      if (configService.getOneissTestMode()) {
        logger.info(`Test mode enabled - skipping ONEISS submission for job ${job.id}`);
        result = {
          response_code: 'TEST',
          message: 'Test mode - XML generated but not submitted',
          xml: xmlPayload
        };
      } else {
        if (!soapClient.isInitialized()) {
          await soapClient.initialize();
        }
        
        const apiResult = await soapClient.pushInjuryData(xmlPayload);
        result = soapClient.parseResponseCode(apiResult);
        logger.info(`ONEISS submission completed with code: ${result.code} for job ${job.id}`);
      }

      // 6. Store results in job record
      await jobService.storeJobResult(job.id, JSON.stringify(result));
      logger.info(`Results stored for job ${job.id}`);

      return {
        success: true,
        result: JSON.stringify(result)
      };
    } catch (error) {
      const errorMessage = `Transformation failed for job ${job.id}: ${(error as Error).message}`;
      logger.error(errorMessage);
      
      // Store error in job record
      await jobService.storeJobResult(job.id, '', errorMessage);
      
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * Process a job from the queue (task 2.8.2)
   */
  async processJob(jobId: string): Promise<void> {
    const job = await jobService.getJob(jobId);
    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }

    // Update job status to running
    await jobService.updateJobStatus(jobId, 'running');
    
    // Execute the transformation
    const result = await this.executeTransformation(job);
    
    // Update job status based on result
    const newStatus: JobStatus = result.success ? 'completed' : 'failed';
    await jobService.updateJobStatus(jobId, newStatus);
  }
}

export default new TransformService();