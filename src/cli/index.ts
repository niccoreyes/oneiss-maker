#!/usr/bin/env ts-node

import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { JobType } from '../jobs/job.service';
import jobService from '../jobs/job.service';
import transformService from '../core/transform.service';
import logger from '../utils/logger';

// Initialize reference table service
import referenceTableService from '../core/reference-tables/reference-table.service';

async function initializeServices() {
  await referenceTableService.initialize();
}

// etl:single command (task 5.1.3)
async function handleSingleTransformation(argv: any) {
  try {
    await initializeServices();
    
    const job = await jobService.createJob({
      type: 'single' as JobType,
      fhirResourceIds: [argv.resourceId],
      oneissParams: {},
      createdBy: 'cli'
    });
    
    console.log(`Created job ${job.id} for resource ${argv.resourceId}`);
    
    if (argv.wait) {
      // Wait for the job to complete
      console.log('Processing job...');
      await transformService.processJob(job.id);
      
      // Get and display the result
      const updatedJob = await jobService.getJob(job.id);
      if (updatedJob?.result) {
        console.log('Transformation result:', updatedJob.result);
      }
    } else {
      console.log('Job created. Use status command to check progress.');
    }
  } catch (error) {
    logger.error(`Error in single transformation: ${(error as Error).message}`);
    process.exit(1);
  }
}

// etl:batch command (tasks 5.1.4-5.1.5)
async function handleBatchTransformation(argv: any) {
  try {
    await initializeServices();
    
    let fhirResourceIds: string[] = [];
    
    if (argv.startDate && argv.endDate) {
      // Batch by date range
      console.log(`Fetching resources from ${argv.startDate} to ${argv.endDate}`);
      // In a real implementation, this would call the FHIR client to get resources by date range
      // For now, we'll just generate some dummy IDs
      fhirResourceIds = [`Patient/dummy-${argv.startDate}-to-${argv.endDate}`];
    } else if (argv.resourceList) {
      // Batch from file
      const fs = require('fs');
      const content = fs.readFileSync(argv.resourceList, 'utf8');
      fhirResourceIds = content.split('\n').map((id: string) => id.trim()).filter(Boolean);
    } else {
      throw new Error('Either --start-date and --end-date or --resource-list must be provided');
    }
    
    const job = await jobService.createJob({
      type: 'batch',
      fhirResourceIds,
      oneissParams: {},
      createdBy: 'cli'
    });
    
    console.log(`Created batch job ${job.id} for ${fhirResourceIds.length} resources`);
    
    if (argv.wait) {
      // Process each resource individually as sub-jobs
      for (const resourceId of fhirResourceIds) {
        console.log(`Processing resource: ${resourceId}`);
        // In a real implementation, we would create sub-jobs for each resource
        // For now, we'll just process each one sequentially
      }
    }
  } catch (error) {
    logger.error(`Error in batch transformation: ${(error as Error).message}`);
    process.exit(1);
  }
}

// etl:status command (task 5.1.6)
async function handleStatus(argv: any) {
  try {
    const job = await jobService.getJob(argv.jobId);
    if (!job) {
      console.error(`Job ${argv.jobId} not found`);
      process.exit(1);
    }
    
    console.log(`Job ID: ${job.id}`);
    console.log(`Status: ${job.status}`);
    console.log(`Type: ${job.type}`);
    console.log(`Progress: ${job.progressCurrent}/${job.progressTotal}`);
    console.log(`Created: ${job.createdAt}`);
    if (job.startedAt) console.log(`Started: ${job.startedAt}`);
    if (job.completedAt) console.log(`Completed: ${job.completedAt}`);
    
    if (job.result) {
      console.log('Result:', job.result);
    }
    if (job.errorLog) {
      console.log('Error:', job.errorLog);
    }
  } catch (error) {
    logger.error(`Error getting job status: ${(error as Error).message}`);
    process.exit(1);
  }
}

// etl:export command (task 5.1.7)
async function handleExport(argv: any) {
  try {
    const job = await jobService.getJob(argv.jobId);
    if (!job) {
      console.error(`Job ${argv.jobId} not found`);
      process.exit(1);
    }
    
    if (!job.result) {
      console.error(`No result available for job ${argv.jobId}`);
      process.exit(1);
    }
    
    const fs = require('fs');
    fs.writeFileSync(argv.output, JSON.stringify(job.result, null, 2));
    console.log(`Job result exported to ${argv.output}`);
  } catch (error) {
    logger.error(`Error exporting job: ${(error as Error).message}`);
    process.exit(1);
  }
}

// Main CLI setup
const cli = yargs(hideBin(process.argv))
  .scriptName('etl')
  .usage('$0 <cmd> [args]')
  .command(
    'single',
    'Transform a single FHIR resource',
    (yargs) => {
      return yargs
        .option('resource-id', {
          describe: 'FHIR resource ID to transform',
          type: 'string',
          demandOption: true,
        })
        .option('wait', {
          describe: 'Wait for job to complete',
          type: 'boolean',
          default: false,
        })
        .option('test-mode', {
          describe: 'Run in test mode (don\'t submit to ONEISS)',
          type: 'boolean',
          default: false,
        });
    },
    handleSingleTransformation
  )
  .command(
    'batch',
    'Transform a batch of FHIR resources',
    (yargs) => {
      return yargs
        .option('start-date', {
          describe: 'Start date for batch (YYYY-MM-DD)',
          type: 'string',
        })
        .option('end-date', {
          describe: 'End date for batch (YYYY-MM-DD)',
          type: 'string',
        })
        .option('resource-list', {
          describe: 'Path to a file containing resource IDs (one per line)',
          type: 'string',
        })
        .option('wait', {
          describe: 'Wait for job to complete',
          type: 'boolean',
          default: false,
        })
        .option('batch-size', {
          describe: 'Size of sub-batches (default: 50)',
          type: 'number',
          default: 50,
        });
    },
    handleBatchTransformation
  )
  .command(
    'status',
    'Check job status',
    (yargs) => {
      return yargs
        .option('job-id', {
          describe: 'Job ID to check',
          type: 'string',
          demandOption: true,
        });
    },
    handleStatus
  )
  .command(
    'export',
    'Export job result',
    (yargs) => {
      return yargs
        .option('job-id', {
          describe: 'Job ID to export',
          type: 'string',
          demandOption: true,
        })
        .option('output', {
          describe: 'Output file path',
          type: 'string',
          demandOption: true,
        });
    },
    handleExport
  )
  .help()
  .argv;

export default cli;