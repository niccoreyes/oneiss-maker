import { JobService, Job } from './job.service';
import { OneissParams } from '../mapping/patient-mapper';

describe('JobService', () => {
  let jobService: JobService;

  beforeEach(() => {
    // We'll create a new instance for each test to avoid state issues
    jobService = new JobService();
    
    // Reset the jobs map by creating a new instance
    (jobService as any).jobs = new Map();
  });

  test('should create a new job', async () => {
    const params = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'test-user'
    };

    const job = await jobService.createJob(params);

    expect(job.id).toBeDefined();
    expect(job.type).toBe('single');
    expect(job.status).toBe('created');
    expect(job.fhirResourceIds).toEqual(['Patient/123']);
    expect(job.createdBy).toBe('test-user');
    expect(job.progressCurrent).toBe(0);
    expect(job.progressTotal).toBe(1);
    expect(job.createdAt).toBeInstanceOf(Date);
  });

  test('should retrieve a job by ID', async () => {
    const params = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'test-user'
    };

    const createdJob = await jobService.createJob(params);
    const retrievedJob = await jobService.getJob(createdJob.id);

    expect(retrievedJob).toBeDefined();
    expect(retrievedJob?.id).toBe(createdJob.id);
    expect(retrievedJob?.type).toBe(createdJob.type);
    expect(retrievedJob?.status).toBe(createdJob.status);
  });

  test('should return undefined for non-existent job', async () => {
    const job = await jobService.getJob('non-existent-id');
    expect(job).toBeUndefined();
  });

  test('should list jobs with no filters', async () => {
    const params1 = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'user1'
    };
    
    const params2 = {
      type: 'batch' as const,
      fhirResourceIds: ['Patient/456', 'Patient/789'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'user2'
    };

    await jobService.createJob(params1);
    await jobService.createJob(params2);

    const jobs = await jobService.listJobs();
    expect(jobs).toHaveLength(2);
  });

  test('should list jobs with status filter', async () => {
    const params1 = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'user1'
    };
    
    const params2 = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/456'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'user2'
    };

    const job1 = await jobService.createJob(params1);
    const job2 = await jobService.createJob(params2);
    
    // Update one job to 'running' status
    await jobService.updateJobStatus(job2.id, 'running');

    const createdJobs = await jobService.listJobs({ status: 'created' });
    expect(createdJobs).toHaveLength(1);
    expect(createdJobs[0].id).toBe(job1.id);
    
    const runningJobs = await jobService.listJobs({ status: 'running' });
    expect(runningJobs).toHaveLength(1);
    expect(runningJobs[0].id).toBe(job2.id);
  });

  test('should list jobs with createdBy filter', async () => {
    const params1 = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'user1'
    };
    
    const params2 = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/456'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'user2'
    };

    await jobService.createJob(params1);
    await jobService.createJob(params2);

    const user1Jobs = await jobService.listJobs({ createdBy: 'user1' });
    expect(user1Jobs).toHaveLength(1);
    expect(user1Jobs[0].createdBy).toBe('user1');
  });

  test('should update job status', async () => {
    const params = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'test-user'
    };

    const job = await jobService.createJob(params);
    expect(job.status).toBe('created');

    const updatedJob = await jobService.updateJobStatus(job.id, 'running');
    expect(updatedJob?.status).toBe('running');
    expect(updatedJob?.startedAt).toBeDefined();

    // Check if the job status was actually updated in the service
    const retrievedJob = await jobService.getJob(job.id);
    expect(retrievedJob?.status).toBe('running');
  });

  test('should update job progress', async () => {
    const params = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'test-user'
    };

    const job = await jobService.createJob(params);

    const updatedJob = await jobService.updateJobStatus(job.id, 'running', { current: 5, total: 10 });
    expect(updatedJob?.progressCurrent).toBe(5);
    expect(updatedJob?.progressTotal).toBe(10);
  });

  test('should store job result', async () => {
    const params = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'test-user'
    };

    const job = await jobService.createJob(params);

    const result = JSON.stringify({ success: true, response_code: '104' });
    const updatedJob = await jobService.storeJobResult(job.id, result);
    
    expect(updatedJob?.result).toBe(result);
    
    // Check if the job result was actually stored in the service
    const retrievedJob = await jobService.getJob(job.id);
    expect(retrievedJob?.result).toBe(result);
  });

  test('should store job error log', async () => {
    const params = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'test-user'
    };

    const job = await jobService.createJob(params);

    const result = JSON.stringify({ success: false });
    const errorLog = 'Error occurred during transformation';
    const updatedJob = await jobService.storeJobResult(job.id, result, errorLog);
    
    expect(updatedJob?.result).toBe(result);
    expect(updatedJob?.errorLog).toBe(errorLog);
  });

  test('should cancel a running job', async () => {
    const params = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'test-user'
    };

    const job = await jobService.createJob(params);
    await jobService.updateJobStatus(job.id, 'running');

    const cancelledJob = await jobService.cancelJob(job.id);
    expect(cancelledJob?.status).toBe('cancelled');
    expect(cancelledJob?.completedAt).toBeDefined();

    // Check if the job status was actually updated in the service
    const retrievedJob = await jobService.getJob(job.id);
    expect(retrievedJob?.status).toBe('cancelled');
  });

  test('should not cancel a non-existent job', async () => {
    const result = await jobService.cancelJob('non-existent-id');
    expect(result).toBeNull();
  });

  test('should not cancel a completed job', async () => {
    const params = {
      type: 'single' as const,
      fhirResourceIds: ['Patient/123'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'test-user'
    };

    const job = await jobService.createJob(params);
    await jobService.updateJobStatus(job.id, 'completed');

    const result = await jobService.cancelJob(job.id);
    expect(result).toBeNull();
  });

  test('should split batch job into sub-jobs', async () => {
    const params = {
      type: 'batch' as const,
      fhirResourceIds: ['Patient/parent'],
      oneissParams: {} as Partial<OneissParams>,
      createdBy: 'test-user'
    };

    const parentJob = await jobService.createJob(params);

    const subJobsData = [
      {
        fhirResourceIds: ['Patient/1', 'Patient/2'],
        oneissParams: { Facility_Code: 'FAC001' } as Partial<OneissParams>
      },
      {
        fhirResourceIds: ['Patient/3'],
        oneissParams: { Facility_Code: 'FAC002' } as Partial<OneissParams>
      }
    ];

    const subJobIds = await jobService.splitBatchJob(parentJob.id, subJobsData);

    expect(subJobIds).toHaveLength(2);
    
    // Check that the first sub-job exists and is of 'single' type
    const subJob1 = await jobService.getJob(subJobIds[0]);
    expect(subJob1?.type).toBe('single');
    expect(subJob1?.fhirResourceIds).toEqual(['Patient/1', 'Patient/2']);
    
    // Check that the second sub-job exists and is of 'single' type
    const subJob2 = await jobService.getJob(subJobIds[1]);
    expect(subJob2?.type).toBe('single');
    expect(subJob2?.fhirResourceIds).toEqual(['Patient/3']);
    
    // Check that the parent job was updated with sub-job IDs
    const updatedParentJob = await jobService.getJob(parentJob.id);
    expect(updatedParentJob?.params).toHaveProperty('isBatchParent', true);
    expect(updatedParentJob?.params).toHaveProperty('subJobIds');
  });

  test('should handle split when parent job does not exist', async () => {
    const subJobsData = [{
      fhirResourceIds: ['Patient/1'],
      oneissParams: { Facility_Code: 'FAC001' } as Partial<OneissParams>
    }];

    await expect(jobService.splitBatchJob('non-existent-parent', subJobsData)).rejects.toThrow('Original job not found: non-existent-parent');
  });

  test('should maintain pagination in listJobs', async () => {
    // Create several jobs
    for (let i = 0; i < 5; i++) {
      const params = {
        type: 'single' as const,
        fhirResourceIds: [`Patient/${i}`],
        oneissParams: {} as Partial<OneissParams>,
        createdBy: 'test-user'
      };
      
      await jobService.createJob(params);
    }

    // Get first 2 jobs
    const firstPage = await jobService.listJobs({ limit: 2, offset: 0 });
    expect(firstPage).toHaveLength(2);

    // Get next 2 jobs
    const secondPage = await jobService.listJobs({ limit: 2, offset: 2 });
    expect(secondPage).toHaveLength(2);

    // Ensure no overlap between pages
    const firstPageIds = firstPage.map(job => job.id);
    const secondPageIds = secondPage.map(job => job.id);
    const overlap = firstPageIds.filter(id => secondPageIds.includes(id));
    expect(overlap).toHaveLength(0);
  });
});