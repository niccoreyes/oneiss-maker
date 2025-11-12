import { v4 as uuidv4 } from 'uuid';
import { OneissParams } from '../mapping/patient-mapper';
import transformationQueue from '../queue/transformation.queue';

export type JobStatus = 'created' | 'running' | 'completed' | 'failed' | 'cancelled';
export type JobType = 'single' | 'batch';

export interface Job {
  id: string;
  type: JobType;
  status: JobStatus;
  fhirResourceIds: string[];
  params: Partial<OneissParams>;
  result?: string;  // ONEISS XML or error details
  errorLog?: string;  // stack traces, non-PHI data
  progressCurrent: number;
  progressTotal: number;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  createdBy: string;  // user ID or 'cli'
}

// In-memory storage for jobs (in production, this would be a database)
let jobs: Map<string, Job> = new Map();

export class JobService {
  /**
   * Create a new transformation job (task 2.7.2)
   */
  async createJob(params: {
    type: JobType;
    fhirResourceIds: string[];
    oneissParams: Partial<OneissParams>;
    createdBy: string;
  }): Promise<Job> {
    const job: Job = {
      id: uuidv4(),
      type: params.type,
      status: 'created',
      fhirResourceIds: params.fhirResourceIds,
      params: params.oneissParams,
      progressCurrent: 0,
      progressTotal: params.fhirResourceIds.length,
      createdAt: new Date(),
      createdBy: params.createdBy,
    };

    jobs.set(job.id, job);
    
    // Add job to the queue for processing (task 2.7.6)
    try {
      await transformationQueue.addJob(job);
    } catch (error) {
      console.error(`Failed to add job ${job.id} to queue:`, error);
      // We'll still return the job but mark it as failed if queueing fails
      job.status = 'failed';
      job.errorLog = `Failed to queue job: ${(error as Error).message}`;
      jobs.set(job.id, job);
    }
    
    return job;
  }

  /**
   * Retrieve a job by ID (task 2.7.3)
   */
  async getJob(id: string): Promise<Job | undefined> {
    return jobs.get(id);
  }

  /**
   * List jobs with filters (task 2.7.4)
   */
  async listJobs(filters?: {
    status?: JobStatus;
    createdBy?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
    offset?: number;
  }): Promise<Job[]> {
    let filteredJobs = Array.from(jobs.values());

    if (filters) {
      if (filters.status) {
        filteredJobs = filteredJobs.filter(job => job.status === filters.status);
      }
      
      if (filters.createdBy) {
        filteredJobs = filteredJobs.filter(job => job.createdBy === filters.createdBy);
      }
      
      if (filters.dateFrom) {
        filteredJobs = filteredJobs.filter(job => job.createdAt >= filters.dateFrom);
      }
      
      if (filters.dateTo) {
        filteredJobs = filteredJobs.filter(job => job.createdAt <= filters.dateTo);
      }
    }

    // Apply pagination if specified
    if (filters?.limit !== undefined && filters?.offset !== undefined) {
      return filteredJobs.slice(filters.offset, filters.offset + filters.limit);
    }

    return filteredJobs;
  }

  /**
   * Update job status (task 2.7.5)
   */
  async updateJobStatus(id: string, status: JobStatus, progress?: { current: number; total: number }): Promise<Job | null> {
    const job = jobs.get(id);
    if (!job) {
      return null;
    }

    job.status = status;
    
    if (progress) {
      job.progressCurrent = progress.current;
      job.progressTotal = progress.total;
    }

    // Set timestamps based on status
    if (status === 'running' && !job.startedAt) {
      job.startedAt = new Date();
    } else if ((status === 'completed' || status === 'failed' || status === 'cancelled') && !job.completedAt) {
      job.completedAt = new Date();
    }

    jobs.set(id, job);
    return job;
  }

  /**
   * Store transformation results in job record (task 2.7.8)
   */
  async storeJobResult(id: string, result: string, errorLog?: string): Promise<Job | null> {
    const job = jobs.get(id);
    if (!job) {
      return null;
    }

    job.result = result;
    if (errorLog) {
      job.errorLog = errorLog;
    }

    jobs.set(id, job);
    return job;
  }

  /**
   * Cancel a running job (task 2.7.7)
   */
  async cancelJob(id: string): Promise<Job | null> {
    const job = jobs.get(id);
    if (!job || (job.status !== 'created' && job.status !== 'running')) {
      return null;
    }

    job.status = 'cancelled';
    job.completedAt = new Date();

    jobs.set(id, job);
    return job;
  }

  /**
   * Handle batch job splitting and progress tracking (task 2.7.9)
   */
  async splitBatchJob(
    originalJobId: string, 
    subJobsData: Array<{
      fhirResourceIds: string[];
      oneissParams: Partial<OneissParams>;
    }>
  ): Promise<string[]> {
    const originalJob = jobs.get(originalJobId);
    if (!originalJob) {
      throw new Error(`Original job not found: ${originalJobId}`);
    }

    const subJobIds: string[] = [];
    
    for (const subJobData of subJobsData) {
      const subJob = await this.createJob({
        type: 'single',
        fhirResourceIds: subJobData.fhirResourceIds,
        oneissParams: subJobData.oneissParams,
        createdBy: originalJob.createdBy,
      });
      
      subJobIds.push(subJob.id);
    }

    // Update the original job to indicate it's split
    originalJob.params.isBatchParent = true;
    originalJob.params.subJobIds = subJobIds;
    
    jobs.set(originalJobId, originalJob);

    return subJobIds;
  }
}

export default new JobService();