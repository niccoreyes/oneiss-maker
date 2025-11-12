import { jest } from '@jest/globals';
import { handleSingleTransformation, handleBatchTransformation, handleStatus, handleExport } from './index';
import { JobType } from '../../jobs/job.service';
import jobService from '../../jobs/job.service';
import transformService from '../../core/transform.service';
import referenceTableService from '../../core/reference-tables/reference-table.service';

// Mock all dependencies
jest.mock('../../jobs/job.service');
jest.mock('../../core/transform.service');
jest.mock('../../core/reference-tables/reference-table.service');

const mockJobService = jobService as jest.Mocked<typeof jobService>;
const mockTransformService = transformService as jest.Mocked<typeof transformService>;
const mockReferenceTableService = referenceTableService as jest.Mocked<typeof referenceTableService>;

// Mock console functions to prevent output during tests
global.console = {
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
  debug: jest.fn(),
  table: jest.fn(),
  dir: jest.fn(),
  time: jest.fn(),
  timeEnd: jest.fn(),
  timeLog: jest.fn(),
  trace: jest.fn(),
  group: jest.fn(),
  groupCollapsed: jest.fn(),
  groupEnd: jest.fn(),
  assert: jest.fn(),
  clear: jest.fn(),
  count: jest.fn(),
  countReset: jest.fn(),
  profile: jest.fn(),
  profileEnd: jest.fn(),
  timeStamp: jest.fn(),
} as Console;

// Mock process.exit
const originalExit = process.exit;
beforeAll(() => {
  process.exit = jest.fn() as any;
});
afterAll(() => {
  process.exit = originalExit;
});

describe('CLI Handlers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mocks
    mockReferenceTableService.initialize.mockResolvedValue(undefined);
  });

  describe('handleSingleTransformation', () => {
    test('should handle single transformation successfully', async () => {
      const mockJob = {
        id: 'job123',
        type: 'single' as JobType,
        fhirResourceIds: ['Patient/123'],
        params: {},
        status: 'created',
        progressCurrent: 0,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'cli'
      };

      mockJobService.createJob.mockResolvedValue(mockJob);

      const argv = {
        resourceId: 'Patient/123',
        wait: false,
        testMode: false
      };

      await handleSingleTransformation(argv);

      expect(mockReferenceTableService.initialize).toHaveBeenCalled();
      expect(mockJobService.createJob).toHaveBeenCalledWith({
        type: 'single',
        fhirResourceIds: ['Patient/123'],
        oneissParams: {},
        createdBy: 'cli'
      });
      expect(console.log).toHaveBeenCalledWith(`Created job ${mockJob.id} for resource Patient/123`);
    });

    test('should process job when wait flag is true', async () => {
      const mockJob = {
        id: 'job123',
        type: 'single' as JobType,
        fhirResourceIds: ['Patient/123'],
        params: {},
        status: 'created',
        progressCurrent: 0,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'cli'
      };

      mockJobService.createJob.mockResolvedValue(mockJob);
      mockJobService.getJob.mockResolvedValue({
        ...mockJob,
        result: JSON.stringify({ success: true })
      } as any);

      const argv = {
        resourceId: 'Patient/123',
        wait: true,
        testMode: false
      };

      await handleSingleTransformation(argv);

      expect(mockTransformService.processJob).toHaveBeenCalledWith('job123');
      expect(console.log).toHaveBeenCalledWith('Processing job...');
      expect(console.log).toHaveBeenCalledWith('Transformation result:', JSON.stringify({ success: true }));
    });

    test('should handle errors during single transformation', async () => {
      const originalProcessExit = process.exit;
      process.exit = jest.fn() as any;

      mockReferenceTableService.initialize.mockRejectedValue(new Error('Initialization failed'));

      const argv = {
        resourceId: 'Patient/123',
        wait: false,
        testMode: false
      };

      await handleSingleTransformation(argv);

      expect(console.error).toHaveBeenCalledWith('Error in single transformation: Initialization failed');
      expect(process.exit).toHaveBeenCalledWith(1);

      process.exit = originalProcessExit;
    });
  });

  describe('handleBatchTransformation', () => {
    test('should handle batch transformation by date range', async () => {
      const mockJob = {
        id: 'batch-job123',
        type: 'batch',
        fhirResourceIds: ['Patient/dummy-2023-01-01-to-2023-01-31'],
        params: {},
        status: 'created',
        progressCurrent: 0,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'cli'
      };

      mockJobService.createJob.mockResolvedValue(mockJob);

      const argv = {
        startDate: '2023-01-01',
        endDate: '2023-01-31',
        wait: false
      };

      await handleBatchTransformation(argv);

      expect(console.log).toHaveBeenCalledWith(`Fetching resources from 2023-01-01 to 2023-01-31`);
      expect(mockJobService.createJob).toHaveBeenCalledWith({
        type: 'batch',
        fhirResourceIds: ['Patient/dummy-2023-01-01-to-2023-01-31'],
        oneissParams: {},
        createdBy: 'cli'
      });
      expect(console.log).toHaveBeenCalledWith(`Created batch job ${mockJob.id} for 1 resources`);
    });

    test('should handle batch transformation from resource list file', async () => {
      // Mock fs module for file reading
      jest.doMock('fs', () => ({
        readFileSync: jest.fn(() => 'Patient/1\nPatient/2\nPatient/3\n')
      }));

      const fs = require('fs');
      (fs.readFileSync as jest.Mock).mockReturnValue('Patient/1\nPatient/2\nPatient/3\n');

      const mockJob = {
        id: 'batch-job456',
        type: 'batch',
        fhirResourceIds: ['Patient/1', 'Patient/2', 'Patient/3'],
        params: {},
        status: 'created',
        progressCurrent: 0,
        progressTotal: 3,
        createdAt: new Date(),
        createdBy: 'cli'
      };

      mockJobService.createJob.mockResolvedValue(mockJob);

      const argv = {
        resourceList: '/path/to/resource-list.txt',
        wait: false
      };

      await handleBatchTransformation(argv);

      expect(fs.readFileSync).toHaveBeenCalledWith('/path/to/resource-list.txt', 'utf8');
      expect(mockJobService.createJob).toHaveBeenCalledWith({
        type: 'batch',
        fhirResourceIds: ['Patient/1', 'Patient/2', 'Patient/3'],
        oneissParams: {},
        createdBy: 'cli'
      });
      expect(console.log).toHaveBeenCalledWith(`Created batch job ${mockJob.id} for 3 resources`);
    });

    test('should require either date range or resource list', async () => {
      const originalProcessExit = process.exit;
      process.exit = jest.fn() as any;

      const argv = {
        wait: false
      };

      await handleBatchTransformation(argv);

      expect(console.error).toHaveBeenCalledWith('Error in batch transformation: Either --start-date and --end-date or --resource-list must be provided');
      expect(process.exit).toHaveBeenCalledWith(1);

      process.exit = originalProcessExit;
    });

    test('should handle errors during batch transformation', async () => {
      const originalProcessExit = process.exit;
      process.exit = jest.fn() as any;

      mockReferenceTableService.initialize.mockRejectedValue(new Error('Initialization failed'));

      const argv = {
        startDate: '2023-01-01',
        endDate: '2023-01-31',
        wait: false
      };

      await handleBatchTransformation(argv);

      expect(console.error).toHaveBeenCalledWith('Error in batch transformation: Initialization failed');
      expect(process.exit).toHaveBeenCalledWith(1);

      process.exit = originalProcessExit;
    });
  });

  describe('handleStatus', () => {
    test('should display job status', async () => {
      const mockJob = {
        id: 'job123',
        type: 'single' as JobType,
        status: 'completed',
        fhirResourceIds: ['Patient/123'],
        params: {},
        result: JSON.stringify({ success: true }),
        progressCurrent: 1,
        progressTotal: 1,
        createdAt: new Date('2023-01-01'),
        completedAt: new Date('2023-01-02'),
        createdBy: 'cli'
      };

      mockJobService.getJob.mockResolvedValue(mockJob);

      const argv = {
        jobId: 'job123'
      };

      await handleStatus(argv);

      expect(mockJobService.getJob).toHaveBeenCalledWith('job123');
      expect(console.log).toHaveBeenCalledWith(`Job ID: ${mockJob.id}`);
      expect(console.log).toHaveBeenCalledWith(`Status: ${mockJob.status}`);
      expect(console.log).toHaveBeenCalledWith(`Type: ${mockJob.type}`);
      expect(console.log).toHaveBeenCalledWith(`Progress: ${mockJob.progressCurrent}/${mockJob.progressTotal}`);
      expect(console.log).toHaveBeenCalledWith(`Created: ${mockJob.createdAt}`);
      expect(console.log).toHaveBeenCalledWith(`Completed: ${mockJob.completedAt}`);
      expect(console.log).toHaveBeenCalledWith('Result:', JSON.stringify({ success: true }));
    });

    test('should handle non-existent job', async () => {
      const originalProcessExit = process.exit;
      process.exit = jest.fn() as any;

      mockJobService.getJob.mockResolvedValue(undefined);

      const argv = {
        jobId: 'non-existent'
      };

      await handleStatus(argv);

      expect(console.error).toHaveBeenCalledWith('Job non-existent not found');
      expect(process.exit).toHaveBeenCalledWith(1);

      process.exit = originalProcessExit;
    });

    test('should handle errors during status check', async () => {
      const originalProcessExit = process.exit;
      process.exit = jest.fn() as any;

      mockJobService.getJob.mockRejectedValue(new Error('Database error'));

      const argv = {
        jobId: 'job123'
      };

      await handleStatus(argv);

      expect(console.error).toHaveBeenCalledWith('Error getting job status: Database error');
      expect(process.exit).toHaveBeenCalledWith(1);

      process.exit = originalProcessExit;
    });
  });

  describe('handleExport', () => {
    test('should export job result to file', async () => {
      // Mock fs module for file writing
      const mockWriteFileSync = jest.fn();
      jest.doMock('fs', () => ({
        writeFileSync: mockWriteFileSync
      }));

      const mockJob = {
        id: 'job123',
        type: 'single' as JobType,
        status: 'completed',
        fhirResourceIds: ['Patient/123'],
        params: {},
        result: JSON.stringify({ success: true }),
        progressCurrent: 1,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'cli'
      };

      mockJobService.getJob.mockResolvedValue(mockJob);

      const argv = {
        jobId: 'job123',
        output: '/path/to/output.json'
      };

      await handleExport(argv);

      expect(mockJobService.getJob).toHaveBeenCalledWith('job123');
      expect(mockWriteFileSync).toHaveBeenCalledWith('/path/to/output.json', JSON.stringify({ success: true }, null, 2));
      expect(console.log).toHaveBeenCalledWith(`Job result exported to /path/to/output.json`);
    });

    test('should handle non-existent job export', async () => {
      const originalProcessExit = process.exit;
      process.exit = jest.fn() as any;

      mockJobService.getJob.mockResolvedValue(undefined);

      const argv = {
        jobId: 'non-existent',
        output: '/path/to/output.json'
      };

      await handleExport(argv);

      expect(console.error).toHaveBeenCalledWith('Job non-existent not found');
      expect(process.exit).toHaveBeenCalledWith(1);

      process.exit = originalProcessExit;
    });

    test('should handle missing result during export', async () => {
      const originalProcessExit = process.exit;
      process.exit = jest.fn() as any;

      const mockJob = {
        id: 'job123',
        type: 'single' as JobType,
        status: 'failed',  // Job failed, so no result
        fhirResourceIds: ['Patient/123'],
        params: {},
        // No result property
        progressCurrent: 0,
        progressTotal: 1,
        createdAt: new Date(),
        createdBy: 'cli'
      };

      mockJobService.getJob.mockResolvedValue(mockJob);

      const argv = {
        jobId: 'job123',
        output: '/path/to/output.json'
      };

      await handleExport(argv);

      expect(console.error).toHaveBeenCalledWith('No result available for job job123');
      expect(process.exit).toHaveBeenCalledWith(1);

      process.exit = originalProcessExit;
    });

    test('should handle errors during export', async () => {
      const originalProcessExit = process.exit;
      process.exit = jest.fn() as any;

      mockJobService.getJob.mockRejectedValue(new Error('Database error'));

      const argv = {
        jobId: 'job123',
        output: '/path/to/output.json'
      };

      await handleExport(argv);

      expect(console.error).toHaveBeenCalledWith('Error exporting job: Database error');
      expect(process.exit).toHaveBeenCalledWith(1);

      process.exit = originalProcessExit;
    });
  });
});