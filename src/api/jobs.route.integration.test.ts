import request from 'supertest';
import express from 'express';
import jobsRouter from '../jobs.route';
import jobService from '../../jobs/job.service';
import transformService from '../../core/transform.service';
import { validateParams } from '../../core/mapping/validation';

// Mock the services
jest.mock('../../jobs/job.service');
jest.mock('../../core/transform.service');
jest.mock('../../core/mapping/validation');

const mockJobService = jobService as jest.Mocked<typeof jobService>;
const mockTransformService = transformService as jest.Mocked<typeof transformService>;
const mockValidateParams = validateParams as jest.MockedFunction<typeof validateParams>;

describe('Jobs API - Integration Tests', () => {
  let app: express.Application;

  beforeEach(() => {
    jest.clearAllMocks();
    app = express();
    app.use(express.json());
    app.use('/api/v1/jobs', jobsRouter);

    // Setup default mock implementations
    mockValidateParams.mockReturnValue({ isValid: true, errors: [] });
  });

  describe('Complete Job Lifecycle', () => {
    test('should create, retrieve status, get result, and cancel a job', async () => {
      // Step 1: Create a job
      const mockJob = {
        id: 'test-job-id',
        type: 'single',
        status: 'created',
        fhirResourceIds: ['Patient/123'],
        params: {},
        progressCurrent: 0,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'api'
      };

      mockJobService.createJob.mockResolvedValue(mockJob);

      const createResponse = await request(app)
        .post('/api/v1/jobs')
        .send({
          type: 'single',
          fhirResourceIds: ['Patient/123'],
          oneissParams: {},
          createdBy: 'test-user'
        })
        .expect(202);

      expect(createResponse.body.id).toBe('test-job-id');
      expect(mockJobService.createJob).toHaveBeenCalled();

      // Step 2: Get job status
      const mockJobWithStatus = {
        ...mockJob,
        status: 'running',
        progressCurrent: 1,
        progressTotal: 1,
        startedAt: new Date()
      };

      mockJobService.getJob.mockResolvedValue(mockJobWithStatus);

      const statusResponse = await request(app)
        .get('/api/v1/jobs/test-job-id/status')
        .expect(200);

      expect(statusResponse.body.status).toBe('running');
      expect(statusResponse.body.progress.current).toBe(1);
      expect(statusResponse.body.progress.total).toBe(1);

      // Step 3: Update job to completed and add result
      const mockJobCompleted = {
        ...mockJobWithStatus,
        status: 'completed',
        result: JSON.stringify({ success: true, response_code: '104' }),
        completedAt: new Date()
      };

      mockJobService.getJob.mockResolvedValue(mockJobCompleted);

      const resultResponse = await request(app)
        .get('/api/v1/jobs/test-job-id/result')
        .expect(200);

      expect(resultResponse.body.result).toBe(JSON.stringify({ success: true, response_code: '104' }));

      // Step 4: Cancel the job (though it's already completed, let's see the failure case)
      mockJobService.cancelJob.mockResolvedValue(null); // Return null since job is already completed

      const cancelResponse = await request(app)
        .post('/api/v1/jobs/test-job-id/cancel')
        .expect(404);

      expect(cancelResponse.body.error).toBe('Job not found or could not be cancelled');
    });

    test('should handle job creation error gracefully', async () => {
      // Mock job creation to fail
      mockJobService.createJob.mockRejectedValue(new Error('Database connection failed'));

      const response = await request(app)
        .post('/api/v1/jobs')
        .send({
          type: 'single',
          fhirResourceIds: ['Patient/123'],
          oneissParams: {},
          createdBy: 'test-user'
        })
        .expect(500);

      expect(response.body.error).toBe('Failed to create job');
    });

    test('should handle validation error during job creation', async () => {
      // Mock validation to fail
      mockValidateParams.mockReturnValue({
        isValid: false,
        errors: ['Missing required field: Facility_Code']
      });

      const response = await request(app)
        .post('/api/v1/jobs')
        .send({
          type: 'single',
          fhirResourceIds: ['Patient/123'],
          oneissParams: { Patient_Last_Name: 'Doe' }, // Missing required fields
          createdBy: 'test-user'
        })
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
      expect(response.body.details).toEqual(['Missing required field: Facility_Code']);
    });

    test('should handle not found errors for missing jobs', async () => {
      // Mock job service to return undefined for all get requests
      mockJobService.getJob.mockResolvedValue(undefined);

      // Test getting a specific job
      const jobResponse = await request(app)
        .get('/api/v1/jobs/non-existent-id')
        .expect(404);

      expect(jobResponse.body.error).toBe('Job not found');

      // Test getting job status
      const statusResponse = await request(app)
        .get('/api/v1/jobs/non-existent-id/status')
        .expect(404);

      expect(statusResponse.body.error).toBe('Job not found');

      // Test getting job result
      const resultResponse = await request(app)
        .get('/api/v1/jobs/non-existent-id/result')
        .expect(404);

      expect(resultResponse.body.error).toBe('Job not found');
    });
  });

  describe('Job Listing with Different Filters', () => {
    test('should list jobs with pagination and filters', async () => {
      const mockJobs = [
        {
          id: 'job1',
          type: 'single',
          status: 'completed',
          fhirResourceIds: ['Patient/1'],
          params: {},
          progressCurrent: 1,
          progressTotal: 1,
          createdAt: new Date('2023-01-01'),
          createdBy: 'user1'
        },
        {
          id: 'job2',
          type: 'batch',
          status: 'running',
          fhirResourceIds: ['Patient/2', 'Patient/3'],
          params: {},
          progressCurrent: 5,
          progressTotal: 10,
          createdAt: new Date('2023-01-02'),
          createdBy: 'user2'
        }
      ];

      mockJobService.listJobs.mockResolvedValue(mockJobs);

      const response = await request(app)
        .get('/api/v1/jobs?status=completed&createdBy=user1&limit=10&offset=0')
        .expect(200);

      expect(response.body).toEqual(mockJobs);
      expect(mockJobService.listJobs).toHaveBeenCalledWith({
        status: 'completed',
        createdBy: 'user1',
        limit: 10,
        offset: 0
      });
    });

    test('should handle errors during job listing', async () => {
      mockJobService.listJobs.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .get('/api/v1/jobs')
        .expect(500);

      expect(response.body.error).toBe('Failed to list jobs');
    });
  });

  describe('Job Validation', () => {
    test('should validate request body properly', async () => {
      // Test missing type
      let response = await request(app)
        .post('/api/v1/jobs')
        .send({
          // Missing type
          fhirResourceIds: ['Patient/123'],
          oneissParams: {},
          createdBy: 'test-user'
        })
        .expect(400);

      expect(response.body.error).toContain('Invalid input');

      // Test missing fhirResourceIds
      response = await request(app)
        .post('/api/v1/jobs')
        .send({
          type: 'single',
          // Missing fhirResourceIds
          oneissParams: {},
          createdBy: 'test-user'
        })
        .expect(400);

      expect(response.body.error).toContain('Invalid input');

      // Test empty fhirResourceIds
      response = await request(app)
        .post('/api/v1/jobs')
        .send({
          type: 'single',
          fhirResourceIds: [],
          oneissParams: {},
          createdBy: 'test-user'
        })
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });
  });

  describe('Job Status Transitions', () => {
    test('should properly transition job statuses', async () => {
      const initialJob = {
        id: 'transition-test',
        type: 'single',
        status: 'created',
        fhirResourceIds: ['Patient/123'],
        params: {},
        progressCurrent: 0,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'api'
      };

      // Create the job
      mockJobService.createJob.mockResolvedValue(initialJob);
      const createResponse = await request(app)
        .post('/api/v1/jobs')
        .send({
          type: 'single',
          fhirResourceIds: ['Patient/123'],
          oneissParams: {},
          createdBy: 'api'
        })
        .expect(202);

      // Check initial status
      let mockJobWithCreatedStatus = { ...initialJob };
      mockJobService.getJob.mockResolvedValue(mockJobWithCreatedStatus);
      let statusResponse = await request(app)
        .get('/api/v1/jobs/transition-test/status')
        .expect(200);

      expect(statusResponse.body.status).toBe('created');

      // Simulate the job being processed and transitioned to running
      const runningJob = {
        ...initialJob,
        status: 'running',
        progressCurrent: 1,
        progressTotal: 1,
        startedAt: new Date()
      };
      mockJobService.getJob.mockResolvedValue(runningJob);
      statusResponse = await request(app)
        .get('/api/v1/jobs/transition-test/status')
        .expect(200);

      expect(statusResponse.body.status).toBe('running');
      expect(statusResponse.body.startedAt).toBeDefined();

      // Simulate the job being completed
      const completedJob = {
        ...runningJob,
        status: 'completed',
        completedAt: new Date(),
        result: JSON.stringify({ response_code: '104', message: 'Success' })
      };
      mockJobService.getJob.mockResolvedValue(completedJob);
      statusResponse = await request(app)
        .get('/api/v1/jobs/transition-test/status')
        .expect(200);

      expect(statusResponse.body.status).toBe('completed');
      expect(statusResponse.body.completedAt).toBeDefined();
    });
  });
});