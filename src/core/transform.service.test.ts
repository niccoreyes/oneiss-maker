import { TransformService } from './transform.service';
import fhirClient from '../core/fhir/fhir-client';
import referenceTableService from '../core/reference-tables/reference-table.service';
import { mapPatient } from '../core/mapping/patient-mapper';
import { mapEncounter } from '../core/mapping/encounter-mapper';
import { mapCondition } from '../core/mapping/condition-mapper';
import { mapObservations } from '../core/mapping/observation-mapper';
import { mergeParams, validateParams } from '../core/mapping/validation';
import xmlGenerator from '../core/xml/xml-generator';
import soapClient from '../core/soap/soap-client';
import jobService from '../jobs/job.service';
import configService from '../config/config.service';

// Mock all dependencies
jest.mock('../core/fhir/fhir-client');
jest.mock('../core/reference-tables/reference-table.service');
jest.mock('../core/mapping/patient-mapper');
jest.mock('../core/mapping/encounter-mapper');
jest.mock('../core/mapping/condition-mapper');
jest.mock('../core/mapping/observation-mapper');
jest.mock('../core/mapping/validation');
jest.mock('../core/xml/xml-generator');
jest.mock('../core/soap/soap-client');
jest.mock('../jobs/job.service');
jest.mock('../config/config.service');

const mockFhirClient = fhirClient as jest.Mocked<typeof fhirClient>;
const mockReferenceTableService = referenceTableService as jest.Mocked<typeof referenceTableService>;
const mockMapPatient = mapPatient as jest.MockedFunction<typeof mapPatient>;
const mockMapEncounter = mapEncounter as jest.MockedFunction<typeof mapEncounter>;
const mockMapCondition = mapCondition as jest.MockedFunction<typeof mapCondition>;
const mockMapObservations = mapObservations as jest.MockedFunction<typeof mapObservations>;
const mockMergeParams = mergeParams as jest.MockedFunction<typeof mergeParams>;
const mockValidateParams = validateParams as jest.MockedFunction<typeof validateParams>;
const mockXmlGenerator = xmlGenerator as jest.Mocked<typeof xmlGenerator>;
const mockSoapClient = soapClient as jest.Mocked<typeof soapClient>;
const mockJobService = jobService as jest.Mocked<typeof jobService>;
const mockConfigService = configService as jest.Mocked<typeof configService>;

describe('TransformService', () => {
  let transformService: TransformService;

  beforeEach(() => {
    jest.clearAllMocks();
    
    transformService = new TransformService();
    
    // Setup default mocks
    mockConfigService.getFacilityCode.mockReturnValue('FAC001');
    mockConfigService.getFacilityName.mockReturnValue('Test Facility');
    mockConfigService.getOneissTestMode.mockReturnValue(true);  // Default to test mode
    
    // Default mock returns for mappers
    mockMapPatient.mockReturnValue({ Patient_Last_Name: 'Doe' });
    mockMapEncounter.mockReturnValue({ Encounter_Date: '2023-01-01' });
    mockMapCondition.mockReturnValue({ Diagnosis: 'Test Diagnosis' });
    mockMapObservations.mockReturnValue({ inj_intent_code: '1' });
    
    // Default mock for mergeParams
    mockMergeParams.mockImplementation((...params) => {
      return Object.assign({}, ...params);
    });
    
    // Default mock for validateParams
    mockValidateParams.mockReturnValue({ isValid: true, errors: [] });
    
    // Default mock for XML generation
    mockXmlGenerator.generateSoapEnvelope.mockReturnValue('<xml>test</xml>');
    mockXmlGenerator.validateParamsForXml.mockReturnValue({ isValid: true, errors: [] });
    
    // Default mock for SOAP client
    mockSoapClient.isInitialized.mockReturnValue(true);
    mockSoapClient.pushInjuryData.mockResolvedValue({ response_code: '104' });
    mockSoapClient.parseResponseCode.mockReturnValue({ code: '104', message: 'Success' });
  });

  test('should execute transformation successfully', async () => {
    // Mock a job
    const mockJob = {
      id: 'job123',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/123'],
      params: {},
      progressCurrent: 0,
      progressTotal: 1,
      createdAt: new Date(),
      createdBy: 'test-user'
    };

    // Mock FHIR client to return a patient
    mockFhirClient.getPatient.mockResolvedValue({
      resourceType: 'Patient',
      id: '123',
      name: [{ family: 'Doe', given: ['John'] }],
      gender: 'male',
      birthDate: '1990-01-01'
    } as any);

    // Mock the job result storage
    mockJobService.storeJobResult.mockResolvedValue(mockJob as any);

    const result = await transformService.executeTransformation(mockJob);

    expect(result.success).toBe(true);
    expect(mockFhirClient.getPatient).toHaveBeenCalledWith('123');
    expect(mockMapPatient).toHaveBeenCalled();
    expect(mockMergeParams).toHaveBeenCalled();
    expect(mockValidateParams).toHaveBeenCalled();
    expect(mockXmlGenerator.generateSoapEnvelope).toHaveBeenCalled();
    expect(mockJobService.storeJobResult).toHaveBeenCalled();
  });

  test('should handle transformation failure', async () => {
    // Mock a job
    const mockJob = {
      id: 'job123',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/123'],
      params: {},
      progressCurrent: 0,
      progressTotal: 1,
      createdAt: new Date(),
      createdBy: 'test-user'
    };

    // Mock FHIR client to throw an error
    mockFhirClient.getPatient.mockRejectedValue(new Error('Patient not found'));

    // Mock the job result storage
    mockJobService.storeJobResult.mockResolvedValue(mockJob as any);

    const result = await transformService.executeTransformation(mockJob);

    expect(result.success).toBe(false);
    expect(result.error).toContain('Patient not found');
    expect(mockJobService.storeJobResult).toHaveBeenCalledWith(mockJob.id, '', expect.stringContaining('Patient not found'));
  });

  test('should handle multiple resource types in transformation', async () => {
    // Mock a job with multiple resource IDs
    const mockJob = {
      id: 'job123',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/123', 'Encounter/456', 'Condition/789'],
      params: {},
      progressCurrent: 0,
      progressTotal: 3,
      createdAt: new Date(),
      createdBy: 'test-user'
    };

    // Mock FHIR client responses
    mockFhirClient.getPatient.mockResolvedValue({
      resourceType: 'Patient',
      id: '123',
      name: [{ family: 'Doe', given: ['John'] }]
    } as any);

    mockFhirClient.getEncounter.mockResolvedValue({
      resourceType: 'Encounter',
      id: '456',
      status: 'finished'
    } as any);

    mockFhirClient.getConditions.mockResolvedValue({
      resourceType: 'Bundle',
      entry: [{
        resource: {
          resourceType: 'Condition',
          id: '789',
          code: { coding: [{ code: 'test-code' }] }
        }
      }]
    } as any);

    // Mock the job result storage
    mockJobService.storeJobResult.mockResolvedValue(mockJob as any);

    const result = await transformService.executeTransformation(mockJob);

    expect(result.success).toBe(true);
    expect(mockFhirClient.getPatient).toHaveBeenCalledWith('123');
    expect(mockFhirClient.getEncounter).toHaveBeenCalledWith('456');
    expect(mockFhirClient.getConditions).toHaveBeenCalledWith('789');
    expect(mockMapPatient).toHaveBeenCalled();
    expect(mockMapEncounter).toHaveBeenCalled();
    expect(mockMapCondition).toHaveBeenCalled();
  });

  test('should validate parameters during transformation', async () => {
    // Mock a job
    const mockJob = {
      id: 'job123',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/123'],
      params: {},
      progressCurrent: 0,
      progressTotal: 1,
      createdAt: new Date(),
      createdBy: 'test-user'
    };

    // Mock FHIR client response
    mockFhirClient.getPatient.mockResolvedValue({
      resourceType: 'Patient',
      id: '123',
      name: [{ family: 'Doe', given: ['John'] }]
    } as any);

    // Mock validation to fail
    mockValidateParams.mockReturnValue({ 
      isValid: false, 
      errors: ['Missing required field: Patient_Sex'] 
    });

    // Mock the job result storage
    mockJobService.storeJobResult.mockResolvedValue(mockJob as any);

    const result = await transformService.executeTransformation(mockJob);

    expect(result.success).toBe(false);
    expect(result.error).toContain('Validation failed');
    expect(mockValidateParams).toHaveBeenCalled();
  });

  test('should submit to ONEISS API when not in test mode', async () => {
    // Mock config to disable test mode
    mockConfigService.getOneissTestMode.mockReturnValue(false);

    // Mock a job
    const mockJob = {
      id: 'job123',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/123'],
      params: {},
      progressCurrent: 0,
      progressTotal: 1,
      createdAt: new Date(),
      createdBy: 'test-user'
    };

    // Mock FHIR client response
    mockFhirClient.getPatient.mockResolvedValue({
      resourceType: 'Patient',
      id: '123',
      name: [{ family: 'Doe', given: ['John'] }]
    } as any);

    // Mock the job result storage
    mockJobService.storeJobResult.mockResolvedValue(mockJob as any);

    const result = await transformService.executeTransformation(mockJob);

    expect(result.success).toBe(true);
    expect(mockSoapClient.pushInjuryData).toHaveBeenCalledWith('<xml>test</xml>');
    expect(mockSoapClient.parseResponseCode).toHaveBeenCalled();
  });

  test('should skip ONEISS submission in test mode', async () => {
    // Mock config to enable test mode (default)
    mockConfigService.getOneissTestMode.mockReturnValue(true);

    // Mock a job
    const mockJob = {
      id: 'job123',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/123'],
      params: {},
      progressCurrent: 0,
      progressTotal: 1,
      createdAt: new Date(),
      createdBy: 'test-user'
    };

    // Mock FHIR client response
    mockFhirClient.getPatient.mockResolvedValue({
      resourceType: 'Patient',
      id: '123',
      name: [{ family: 'Doe', given: ['John'] }]
    } as any);

    // Mock the job result storage
    mockJobService.storeJobResult.mockResolvedValue(mockJob as any);

    const result = await transformService.executeTransformation(mockJob);

    expect(result.success).toBe(true);
    expect(mockSoapClient.pushInjuryData).not.toHaveBeenCalled();
    // The result should contain test mode message
    expect(mockJobService.storeJobResult).toHaveBeenCalledWith(
      mockJob.id,
      expect.stringContaining('Test mode - XML generated but not submitted')
    );
  });

  test('should process job from queue', async () => {
    // Mock a job
    const mockJob = {
      id: 'job123',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/123'],
      params: {},
      progressCurrent: 0,
      progressTotal: 1,
      createdAt: new Date(),
      createdBy: 'test-user'
    };

    // Mock job service methods
    mockJobService.getJob.mockResolvedValue(mockJob as any);
    mockJobService.updateJobStatus.mockResolvedValue(mockJob as any);

    // Mock FHIR client response
    mockFhirClient.getPatient.mockResolvedValue({
      resourceType: 'Patient',
      id: '123',
      name: [{ family: 'Doe', given: ['John'] }]
    } as any);

    // Mock the job result storage
    mockJobService.storeJobResult.mockResolvedValue(mockJob as any);

    await transformService.processJob('job123');

    // Verify that job status was updated to running
    expect(mockJobService.updateJobStatus).toHaveBeenCalledWith('job123', 'running');
    
    // Verify that job status was updated to completed (success case)
    expect(mockJobService.updateJobStatus).toHaveBeenCalledWith('job123', 'completed');
  });

  test('should update job status to failed on transformation error', async () => {
    // Mock a job
    const mockJob = {
      id: 'job123',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/123'],
      params: {},
      progressCurrent: 0,
      progressTotal: 1,
      createdAt: new Date(),
      createdBy: 'test-user'
    };

    // Mock job service methods
    mockJobService.getJob.mockResolvedValue(mockJob as any);
    mockJobService.updateJobStatus.mockResolvedValue(mockJob as any);

    // Mock FHIR client to throw an error
    mockFhirClient.getPatient.mockRejectedValue(new Error('Patient fetch failed'));

    // Mock the job result storage
    mockJobService.storeJobResult.mockResolvedValue(mockJob as any);

    await transformService.processJob('job123');

    // Verify that job status was updated to running
    expect(mockJobService.updateJobStatus).toHaveBeenCalledWith('job123', 'running');
    
    // Verify that job status was updated to failed (error case)
    expect(mockJobService.updateJobStatus).toHaveBeenCalledWith('job123', 'failed');
  });

  test('should throw error if job not found during processing', async () => {
    // Mock job service to return undefined
    mockJobService.getJob.mockResolvedValue(undefined);

    await expect(transformService.processJob('non-existent-job')).rejects.toThrow('Job not found: non-existent-job');
  });

  test('should initialize SOAP client if not initialized', async () => {
    // Mock config to disable test mode
    mockConfigService.getOneissTestMode.mockReturnValue(false);
    
    // Mock SOAP client to return not initialized
    mockSoapClient.isInitialized.mockReturnValue(false);
    mockSoapClient.initialize.mockResolvedValue(undefined);

    // Mock a job
    const mockJob = {
      id: 'job123',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/123'],
      params: {},
      progressCurrent: 0,
      progressTotal: 1,
      createdAt: new Date(),
      createdBy: 'test-user'
    };

    // Mock FHIR client response
    mockFhirClient.getPatient.mockResolvedValue({
      resourceType: 'Patient',
      id: '123',
      name: [{ family: 'Doe', given: ['John'] }]
    } as any);

    // Mock the job result storage
    mockJobService.storeJobResult.mockResolvedValue(mockJob as any);

    const result = await transformService.executeTransformation(mockJob);

    expect(result.success).toBe(true);
    expect(mockSoapClient.initialize).toHaveBeenCalled();
    expect(mockSoapClient.pushInjuryData).toHaveBeenCalled();
  });
});