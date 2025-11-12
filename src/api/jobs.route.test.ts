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

describe('Jobs API Routes', () => {
  let app: express.Application;

  beforeEach(() => {
    jest.clearAllMocks();
    app = express();
    app.use(express.json());
    app.use('/api/v1/jobs', jobsRouter);

    // Setup default mock implementations
    mockValidateParams.mockReturnValue({ isValid: true, errors: [] });
  });

  describe('POST /', () => {
    test('should create a new job', async () => {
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

      const response = await request(app)
        .post('/api/v1/jobs')
        .send({
          type: 'single',
          fhirResourceIds: ['Patient/123'],
          oneissParams: {},
          createdBy: 'test-user'
        })
        .expect(202);

      expect(response.body).toEqual(mockJob);
      expect(mockJobService.createJob).toHaveBeenCalledWith({
        type: 'single',
        fhirResourceIds: ['Patient/123'],
        oneissParams: {},
        createdBy: 'test-user'
      });
    });

    test('should return 400 for invalid input', async () => {
      const response = await request(app)
        .post('/api/v1/jobs')
        .send({
          // Missing required fields
        })
        .expect(400);

      expect(response.body.error).toContain('Invalid input');
    });

    test('should return 400 for validation failure', async () => {
      mockValidateParams.mockReturnValue({ 
        isValid: false, 
        errors: ['Missing required field'] 
      });

      const response = await request(app)
        .post('/api/v1/jobs')
        .send({
          type: 'single',
          fhirResourceIds: ['Patient/123'],
          oneissParams: { invalid: 'params' },
          createdBy: 'test-user'
        })
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
    });

    test('should return 500 for server error', async () => {
      mockJobService.createJob.mockRejectedValue(new Error('Database error'));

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
  });

  describe('GET /', () => {
    test('should list jobs with default filters', async () => {
      const mockJobs = [{
        id: 'job1',
        type: 'single',
        status: 'created',
        fhirResourceIds: ['Patient/123'],
        params: {},
        progressCurrent: 0,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'test-user'
      }];

      mockJobService.listJobs.mockResolvedValue(mockJobs);

      const response = await request(app)
        .get('/api/v1/jobs')
        .expect(200);

      expect(response.body).toEqual(mockJobs);
      expect(mockJobService.listJobs).toHaveBeenCalledWith({});
    });

    test('should list jobs with filters', async () => {
      const mockJobs = [{
        id: 'job1',
        type: 'single',
        status: 'running',
        fhirResourceIds: ['Patient/123'],
        params: {},
        progressCurrent: 1,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'test-user'
      }];

      mockJobService.listJobs.mockResolvedValue(mockJobs);

      const response = await request(app)
        .get('/api/v1/jobs?status=running&createdBy=test-user&limit=10&offset=0')
        .expect(200);

      expect(response.body).toEqual(mockJobs);
      expect(mockJobService.listJobs).toHaveBeenCalledWith({
        status: 'running',
        createdBy: 'test-user',
        limit: 10,
        offset: 0
      });
    });

    test('should return 500 for server error', async () => {
      mockJobService.listJobs.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .get('/api/v1/jobs')
        .expect(500);

      expect(response.body.error).toBe('Failed to list jobs');
    });
  });

  describe('GET /:id', () => {
    test('should get a specific job', async () => {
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

      mockJobService.getJob.mockResolvedValue(mockJob);

      const response = await request(app)
        .get('/api/v1/jobs/job123')
        .expect(200);

      expect(response.body).toEqual(mockJob);
      expect(mockJobService.getJob).toHaveBeenCalledWith('job123');
    });

    test('should return 404 for non-existent job', async () => {
      mockJobService.getJob.mockResolvedValue(undefined);

      const response = await request(app)
        .get('/api/v1/jobs/non-existent')
        .expect(404);

      expect(response.body.error).toBe('Job not found');
    });

    test('should return 500 for server error', async () => {
      mockJobService.getJob.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .get('/api/v1/jobs/job123')
        .expect(500);

      expect(response.body.error).toBe('Failed to get job');
    });
  });

  describe('GET /:id/status', () => {
    test('should get job status', async () => {
      const mockJob = {
        id: 'job123',
        type: 'single',
        status: 'running',
        fhirResourceIds: ['Patient/123'],
        params: {},
        progressCurrent: 5,
        progressTotal: 10,
        createdAt: new Date(),
        startedAt: new Date(),
        createdBy: 'test-user'
      };

      mockJobService.getJob.mockResolvedValue(mockJob);

      const response = await request(app)
        .get('/api/v1/jobs/job123/status')
        .expect(200);

      expect(response.body).toEqual({
        id: mockJob.id,
        status: mockJob.status,
        progress: {
          current: mockJob.progressCurrent,
          total: mockJob.progressTotal
        },
        createdAt: mockJob.createdAt,
        startedAt: mockJob.startedAt,
        completedAt: mockJob.completedAt
      });
    });

    test('should return 404 for non-existent job', async () => {
      mockJobService.getJob.mockResolvedValue(undefined);

      const response = await request(app)
        .get('/api/v1/jobs/non-existent/status')
        .expect(404);

      expect(response.body.error).toBe('Job not found');
    });
  });

  describe('GET /:id/result', () => {
    test('should get job result', async () => {
      const mockJob = {
        id: 'job123',
        type: 'single',
        status: 'completed',
        fhirResourceIds: ['Patient/123'],
        params: {},
        result: JSON.stringify({ success: true }),
        progressCurrent: 1,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'test-user'
      };

      mockJobService.getJob.mockResolvedValue(mockJob);

      const response = await request(app)
        .get('/api/v1/jobs/job123/result')
        .expect(200);

      expect(response.body).toEqual({
        id: mockJob.id,
        result: mockJob.result,
        errorLog: mockJob.errorLog
      });
    });

    test('should return 404 if no result available', async () => {
      const mockJob = {
        id: 'job123',
        type: 'single',
        status: 'created',
        fhirResourceIds: ['Patient/123'],
        params: {},
        // No result property
        progressCurrent: 0,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'test-user'
      };

      mockJobService.getJob.mockResolvedValue(mockJob);

      const response = await request(app)
        .get('/api/v1/jobs/job123/result')
        .expect(404);

      expect(response.body.error).toBe('No result available for this job');
    });

    test('should return 404 for non-existent job', async () => {
      mockJobService.getJob.mockResolvedValue(undefined);

      const response = await request(app)
        .get('/api/v1/jobs/non-existent/result')
        .expect(404);

      expect(response.body.error).toBe('Job not found');
    });
  });

  describe('POST /:id/cancel', () => {
    test('should cancel a job', async () => {
      const mockJob = {
        id: 'job123',
        type: 'single',
        status: 'cancelled',
        fhirResourceIds: ['Patient/123'],
        params: {},
        progressCurrent: 0,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'test-user'
      };

      mockJobService.cancelJob.mockResolvedValue(mockJob);

      const response = await request(app)
        .post('/api/v1/jobs/job123/cancel')
        .expect(200);

      expect(response.body).toEqual(mockJob);
      expect(mockJobService.cancelJob).toHaveBeenCalledWith('job123');
    });

    test('should return 404 for non-cancellable job', async () => {
      mockJobService.cancelJob.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/v1/jobs/job123/cancel')
        .expect(404);

      expect(response.body.error).toBe('Job not found or could not be cancelled');
    });
  });
});