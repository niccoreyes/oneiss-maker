import request from 'supertest';
import express from 'express';
import { jest } from '@jest/globals';
import app, { initializeServices } from '../../server';
import jobService from '../../jobs/job.service';
import transformService from '../../core/transform.service';
import fhirClient from '../../core/fhir/fhir-client';

// Mock the services to control their behavior during testing
jest.mock('../../jobs/job.service');
jest.mock('../../core/transform.service');
jest.mock('../../core/fhir/fhir-client');
jest.mock('../../core/reference-tables/reference-table.service', () => {
  return {
    default: {
      initialize: jest.fn().mockResolvedValue(undefined),
    }
  };
});

const mockJobService = jobService as jest.Mocked<typeof jobService>;
const mockTransformService = transformService as jest.Mocked<typeof transformService>;
const mockFhirClient = fhirClient as jest.Mocked<typeof fhirClient>;

describe('End-to-End Transformation Flow', () => {
  beforeAll(async () => {
    // Initialize services before running tests
    await initializeServices();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('Complete transformation flow: create job -> process -> get result', async () => {
    // Mock a job creation
    const mockJob = {
      id: 'e2e-test-job-123',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/123'],
      params: {},
      progressCurrent: 0,
      progressTotal: 1,
      createdAt: new Date(),
      createdBy: 'e2e-test'
    };

    // Mock the job creation in job service
    mockJobService.createJob.mockResolvedValue(mockJob);
    mockJobService.getJob.mockResolvedValue(mockJob);
    mockJobService.updateJobStatus.mockResolvedValue(mockJob);
    mockJobService.storeJobResult.mockResolvedValue(mockJob);

    // Mock the FHIR client to return a test patient
    mockFhirClient.getPatient.mockResolvedValue({
      resourceType: 'Patient',
      id: '123',
      name: [{ use: 'official', family: 'Doe', given: ['John'] }],
      gender: 'male',
      birthDate: '1990-01-01',
      address: [{
        use: 'home',
        city: 'Manila',
        state: 'NCR',
        country: 'PH'
      }]
    } as any);

    // Mock the transform service to simulate transformation
    mockTransformService.executeTransformation.mockResolvedValue({
      success: true,
      result: JSON.stringify({ response_code: '104', message: 'Data successfully submitted' })
    });

    // Step 1: Create a transformation job via API
    const createResponse = await request(app)
      .post('/api/v1/jobs')
      .send({
        type: 'single',
        fhirResourceIds: ['Patient/123'],
        createdBy: 'e2e-test'
      })
      .expect(202);

    expect(createResponse.body.id).toBe('e2e-test-job-123');
    expect(createResponse.body.status).toBe('created');

    // Step 2: Check job status
    const statusResponse = await request(app)
      .get(`/api/v1/jobs/e2e-test-job-123/status`)
      .expect(200);

    expect(statusResponse.body.id).toBe('e2e-test-job-123');
    expect(statusResponse.body.status).toBe('created');

    // Step 3: Simulate the job being processed by updating its status
    const runningJob = { ...mockJob, status: 'running', progressCurrent: 1, startedAt: new Date() };
    mockJobService.getJob.mockResolvedValue(runningJob);

    const runningStatusResponse = await request(app)
      .get(`/api/v1/jobs/e2e-test-job-123/status`)
      .expect(200);

    expect(runningStatusResponse.body.status).toBe('running');

    // Step 4: Simulate the job completion
    const completedJob = {
      ...runningJob,
      status: 'completed',
      completedAt: new Date(),
      result: JSON.stringify({ response_code: '104', message: 'Data successfully submitted' })
    };
    mockJobService.getJob.mockResolvedValue(completedJob);

    const finalStatusResponse = await request(app)
      .get(`/api/v1/jobs/e2e-test-job-123/status`)
      .expect(200);

    expect(finalStatusResponse.body.status).toBe('completed');

    // Step 5: Get the transformation result
    const resultResponse = await request(app)
      .get(`/api/v1/jobs/e2e-test-job-123/result`)
      .expect(200);

    expect(resultResponse.body.result).toBe(JSON.stringify({ response_code: '104', message: 'Data successfully submitted' }));
  });

  test('Transformation flow with validation failure', async () => {
    // Mock a job creation that will fail validation
    const mockJob = {
      id: 'e2e-test-job-456',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/456'],
      params: {}, // Missing required params
      progressCurrent: 0,
      progressTotal: 1,
      createdAt: new Date(),
      createdBy: 'e2e-test'
    };

    mockJobService.createJob.mockResolvedValue(mockJob);
    mockJobService.getJob.mockResolvedValue(mockJob);
    mockJobService.updateJobStatus.mockResolvedValue({
      ...mockJob,
      status: 'failed'
    });
    mockJobService.storeJobResult.mockResolvedValue({
      ...mockJob,
      status: 'failed',
      errorLog: 'Validation failed: Missing required fields'
    });

    // Mock the transform service to return failure
    mockTransformService.executeTransformation.mockResolvedValue({
      success: false,
      error: 'Validation failed: Missing required fields'
    });

    // Step 1: Create a transformation job with invalid data
    const createResponse = await request(app)
      .post('/api/v1/jobs')
      .send({
        type: 'single',
        fhirResourceIds: ['Patient/456'],
        createdBy: 'e2e-test'
      })
      .expect(202);

    expect(createResponse.body.id).toBe('e2e-test-job-456');

    // Step 2: Simulate processing that leads to failure
    const failedJob = {
      ...mockJob,
      status: 'failed',
      errorLog: 'Validation failed: Missing required fields'
    };
    mockJobService.getJob.mockResolvedValue(failedJob);

    // Step 3: Get the job status and expect it to be failed
    const statusResponse = await request(app)
      .get(`/api/v1/jobs/e2e-test-job-456/status`)
      .expect(200);

    expect(statusResponse.body.status).toBe('failed');

    // Step 4: Get the result and expect an error
    const resultResponse = await request(app)
      .get(`/api/v1/jobs/e2e-test-job-456/result`)
      .expect(200); // Should return 200 but with error details

    expect(resultResponse.body.errorLog).toContain('Validation failed');
  });

  test('FHIR to ONEISS transformation with complete mapping', async () => {
    // Mock comprehensive FHIR resources
    const fhirPatient = {
      resourceType: 'Patient',
      id: 'complete-test-789',
      name: [
        {
          use: 'official',
          family: 'Dela Cruz',
          given: ['Juan', 'Santos']
        }
      ],
      gender: 'male',
      birthDate: '1995-03-15',
      address: [
        {
          use: 'home',
          line: ['123 Main St'],
          city: 'Manila',
          state: 'NCR',
          postalCode: '1000',
          country: 'PH'
        }
      ],
      identifier: [
        {
          use: 'usual',
          type: {
            coding: [{
              system: 'http://terminology.hl7.org/CodeSystem/v2-0203',
              code: 'SB',
              display: 'Social Beneficiary Identifier'
            }]
          },
          value: '123456789'
        }
      ]
    };

    const fhirEncounter = {
      resourceType: 'Encounter',
      id: 'enc-789',
      status: 'finished',
      class: {
        system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
        code: 'IMP',
        display: 'inpatient encounter'
      },
      period: {
        start: '2023-01-15T10:30:00Z',
        end: '2023-01-17T14:00:00Z'
      }
    };

    const fhirCondition = {
      resourceType: 'Condition',
      id: 'cond-789',
      code: {
        coding: [
          {
            system: 'http://hl7.org/fhir/sid/icd-10',
            code: 'S82.0XXA',
            display: 'Displaced fracture of neck of unspecified tibia, initial encounter for closed fracture'
          },
          {
            system: 'http://hl7.org/fhir/sid/icd-10',
            code: 'V02.1XXD',
            display: 'Pedestrian on foot injured in collision with pedal cycle in traffic accident, subsequent encounter'
          }
        ]
      },
      clinicalStatus: {
        coding: [{
          system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
          code: 'active'
        }]
      }
    };

    // Mock FHIR client calls
    mockFhirClient.getPatient.mockResolvedValue(fhirPatient as any);
    mockFhirClient.getEncounter.mockResolvedValue(fhirEncounter as any);
    mockFhirClient.getConditions.mockResolvedValue({
      resourceType: 'Bundle',
      entry: [{ resource: fhirCondition }]
    } as any);

    // Mock job service
    const mockJob = {
      id: 'complete-transform-789',
      type: 'single',
      status: 'created',
      fhirResourceIds: ['Patient/complete-test-789', 'Encounter/enc-789', 'Condition/cond-789'],
      params: {},
      progressCurrent: 0,
      progressTotal: 3,
      createdAt: new Date(),
      createdBy: 'e2e-test'
    };

    mockJobService.createJob.mockResolvedValue(mockJob);
    mockJobService.getJob.mockResolvedValue(mockJob);
    mockJobService.updateJobStatus.mockResolvedValue(mockJob);
    mockJobService.storeJobResult.mockResolvedValue({
      ...mockJob,
      result: JSON.stringify({ 
        response_code: '104', 
        message: 'Data successfully submitted',
        xml: '<soap:Envelope>...</soap:Envelope>' 
      })
    });

    // Mock the transform service to return a successful transformation
    mockTransformService.executeTransformation.mockResolvedValue({
      success: true,
      result: JSON.stringify({ 
        response_code: '104', 
        message: 'Data successfully submitted',
        xml: '<soap:Envelope>...</soap:Envelope>' 
      })
    });

    // Create a job with multiple FHIR resources
    const createResponse = await request(app)
      .post('/api/v1/jobs')
      .send({
        type: 'single',
        fhirResourceIds: ['Patient/complete-test-789', 'Encounter/enc-789', 'Condition/cond-789'],
        createdBy: 'e2e-test'
      })
      .expect(202);

    expect(createResponse.body.id).toBe('complete-transform-789');
    expect(createResponse.body.fhirResourceIds).toEqual([
      'Patient/complete-test-789', 
      'Encounter/enc-789', 
      'Condition/cond-789'
    ]);

    // Check that the FHIR client was called for each resource type
    expect(mockFhirClient.getPatient).toHaveBeenCalledWith('complete-test-789');
    expect(mockFhirClient.getEncounter).toHaveBeenCalledWith('enc-789');
  });

  test('Transformation flow with batch job', async () => {
    // Mock a batch job
    const batchJob = {
      id: 'batch-job-e2e',
      type: 'batch',
      status: 'created',
      fhirResourceIds: ['Patient/1', 'Patient/2', 'Patient/3'],
      params: {},
      progressCurrent: 0,
      progressTotal: 3,
      createdAt: new Date(),
      createdBy: 'e2e-test'
    };

    mockJobService.createJob.mockResolvedValue(batchJob);
    mockJobService.getJob.mockResolvedValue(batchJob);
    mockJobService.updateJobStatus.mockResolvedValue({
      ...batchJob,
      status: 'running',
      progressCurrent: 2
    });
    mockJobService.storeJobResult.mockResolvedValue({
      ...batchJob,
      result: JSON.stringify({ 
        response_code: '104', 
        message: 'Batch completed successfully',
        processed: 3,
        successful: 3,
        failed: 0
      })
    });

    // Mock transform service for batch
    mockTransformService.executeTransformation.mockResolvedValue({
      success: true,
      result: JSON.stringify({ 
        response_code: '104', 
        message: 'Batch completed successfully',
        processed: 3,
        successful: 3,
        failed: 0
      })
    });

    // Create batch job
    const createResponse = await request(app)
      .post('/api/v1/jobs')
      .send({
        type: 'batch',
        fhirResourceIds: ['Patient/1', 'Patient/2', 'Patient/3'],
        createdBy: 'e2e-test'
      })
      .expect(202);

    expect(createResponse.body.type).toBe('batch');
    expect(createResponse.body.fhirResourceIds).toHaveLength(3);

    // Check progress as batch processes
    const progressResponse = await request(app)
      .get(`/api/v1/jobs/batch-job-e2e/status`)
      .expect(200);

    expect(progressResponse.body.progress.current).toBe(2);
    expect(progressResponse.body.progress.total).toBe(3);
  });
});