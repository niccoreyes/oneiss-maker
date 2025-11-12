import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import configService from '../config/config.service';
import transformService from '../core/transform.service';
import jobService from '../jobs/job.service';
import { Job as JobType } from '../jobs/job.service';

// Create a new instance of Redis
const connection = new IORedis({
  host: configService.getRedisHost(),
  port: configService.getRedisPort(),
  password: configService.getRedisPassword(),
  retryDelayOnFailover: 1000,
  maxLoadingTimeout: 10000
});

/**
 * The queue for processing transformation jobs
 * Implements task 2.7.6: Implement job worker that processes queue
 */
export class TransformationQueue {
  private queue: Queue;
  private worker: Worker | null = null;

  constructor() {
    this.queue = new Queue('transformation', {
      connection,
    });
  }

  /**
   * Add a job to the queue for processing
   */
  async addJob(job: JobType): Promise<string> {
    const jobData = {
      jobId: job.id,
      fhirResourceIds: job.fhirResourceIds,
      params: job.params,
      createdBy: job.createdBy
    };

    const queueJob = await this.queue.add('transform', jobData, {
      jobId: job.id,
      attempts: 3,  // Retry failed jobs up to 3 times
      backoff: {
        type: 'exponential',
        delay: 2000,  // 2 second delay for first retry, exponentially increasing
      },
    });

    return queueJob.id;
  }

  /**
   * Start the worker to process jobs from the queue
   */
  async startWorker(): Promise<void> {
    if (this.worker) {
      console.log('Worker is already running');
      return;
    }

    this.worker = new Worker('transformation', async (job: Job) => {
      console.log(`Processing job ${job.id}`);
      
      // Update job status to running
      await jobService.updateJobStatus(job.data.jobId, 'running');
      
      try {
        // Find the job in our job service
        const jobRecord = await jobService.getJob(job.data.jobId);
        if (!jobRecord) {
          throw new Error(`Job ${job.data.jobId} not found in job service`);
        }
        
        // Execute the transformation using the transform service
        const result = await transformService.executeTransformation(jobRecord);
        
        // Update job status based on result
        const status = result.success ? 'completed' : 'failed';
        await jobService.updateJobStatus(job.data.jobId, status);
        
        // Store the result in the job record
        await jobService.storeJobResult(job.data.jobId, result.result || '', result.error);
        
        console.log(`Job ${job.id} completed with status: ${status}`);
        
        return result;
      } catch (error) {
        console.error(`Error processing job ${job.id}:`, error);
        
        // Update job status to failed
        await jobService.updateJobStatus(job.data.jobId, 'failed');
        
        // Store the error in the job record
        await jobService.storeJobResult(job.data.jobId, '', (error as Error).message);
        
        throw error;
      }
    }, {
      connection,
      concurrency: 5,  // Process up to 5 jobs concurrently
    });

    console.log('Transformation worker started');
  }

  /**
   * Stop the worker gracefully
   */
  async stopWorker(): Promise<void> {
    if (this.worker) {
      await this.worker.close();
      this.worker = null;
      console.log('Transformation worker stopped');
    }
  }

  /**
   * Get job by ID from the queue
   */
  async getJob(jobId: string): Promise<Job | null> {
    return await this.queue.getJob(jobId);
  }

  /**
   * Get stats about the queue
   */
  async getStats(): Promise<{
    waiting: number;
    active: number;
    completed: number;
    failed: number;
    delayed: number;
  }> {
    const waiting = await this.queue.getWaitingCount();
    const active = await this.queue.getActiveCount();
    const completed = await this.queue.getCompletedCount();
    const failed = await this.queue.getFailedCount();
    const delayed = await this.queue.getDelayedCount();

    return {
      waiting,
      active,
      completed,
      failed,
      delayed
    };
  }

  /**
   * Get the BullMQ queue instance (for advanced operations)
   */
  getQueue(): Queue {
    return this.queue;
  }
}

export default new TransformationQueue();