import { Router, Request, Response } from 'express';
import { validateParams } from '../core/mapping/validation';
import jobService from '../jobs/job.service';
import transformService from '../core/transform.service';
import logger from '../utils/logger';

const router = Router();

// Create new transformation job (task 3.1.1)
router.post('/', async (req: Request, res: Response) => {
  try {
    const { type, fhirResourceIds, oneissParams, testMode = false } = req.body;

    // Validate input
    if (!type || !fhirResourceIds || !Array.isArray(fhirResourceIds) || fhirResourceIds.length === 0) {
      return res.status(400).json({ error: 'Invalid input: type and fhirResourceIds are required' });
    }

    // Validate ONEISS parameters if provided
    if (oneissParams) {
      const validation = validateParams(oneissParams);
      if (!validation.isValid) {
        return res.status(400).json({ error: 'Validation failed', details: validation.errors });
      }
    }

    // Create the job
    const job = await jobService.createJob({
      type,
      fhirResourceIds,
      oneissParams: oneissParams || {},
      createdBy: req.body.createdBy || 'api'
    });

        res.status(202).json(job); // 202 Accepted as per task requirements
  } catch (error) {
    logger.error(`Error creating job: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

// List jobs with pagination and filters (task 3.1.2)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, createdBy, dateFrom, dateTo, limit = 10, offset = 0 } = req.query;

    const filters: any = {};
    if (status) filters.status = status;
    if (createdBy) filters.createdBy = createdBy;
    if (dateFrom) filters.dateFrom = new Date(dateFrom as string);
    if (dateTo) filters.dateTo = new Date(dateTo as string);
    if (limit) filters.limit = parseInt(limit as string, 10);
    if (offset) filters.offset = parseInt(offset as string, 10);

    const jobs = await jobService.listJobs(filters);
    res.json(jobs);
  } catch (error) {
    logger.error(`Error listing jobs: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to list jobs' });
  }
});

// Get job details (task 3.1.3)
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const job = await jobService.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json(job);
  } catch (error) {
    logger.error(`Error getting job: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to get job' });
  }
});

// Get job status for polling (task 3.1.4)
router.get('/:id/status', async (req: Request, res: Response) => {
  try {
    const job = await jobService.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    res.json({
      id: job.id,
      status: job.status,
      progress: {
        current: job.progressCurrent,
        total: job.progressTotal
      },
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      completedAt: job.completedAt
    });
  } catch (error) {
    logger.error(`Error getting job status: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to get job status' });
  }
});

// Get transformation result (task 3.1.5)
router.get('/:id/result', async (req: Request, res: Response) => {
  try {
    const job = await jobService.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    if (!job.result) {
      return res.status(404).json({ error: 'No result available for this job' });
    }
    
    res.json({
      id: job.id,
      result: job.result,
      errorLog: job.errorLog
    });
  } catch (error) {
    logger.error(`Error getting job result: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to get job result' });
  }
});

// Cancel running job (task 3.1.6)
router.post('/:id/cancel', async (req: Request, res: Response) => {
  try {
    const job = await jobService.cancelJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found or could not be cancelled' });
    }
    
    res.json(job);
  } catch (error) {
    logger.error(`Error cancelling job: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to cancel job' });
  }
});

export default router;