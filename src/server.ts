import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import routes
import healthRouter from './api/health.route';
import jobsRouter from './api/jobs.route';
import fhirRouter from './api/fhir.route';
import configRouter from './api/config.route';
import referenceTablesRouter from './api/reference-tables.route';

// Import services that need initialization
import referenceTableService from './core/reference-tables/reference-table.service';

// Create Express app
const app = express();

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(express.json({ limit: '10mb' })); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Initialize services
export async function initializeServices() {
  console.log('Initializing services...');
  await referenceTableService.initialize();
  console.log('Services initialized');
}

// API routes
app.use('/health', healthRouter);

// API versioning (as per task 1.6.6)
app.use('/api/v1/jobs', jobsRouter);
app.use('/api/v1/fhir', fhirRouter);
app.use('/api/v1/config', configRouter);
app.use('/api/v1/reference-tables', referenceTablesRouter);

// Root API endpoint
app.use('/api/v1', (req: Request, res: Response) => {
  res.json({ message: 'ONEISS Transformation API v1' });
});

// Global error handler (task 1.6.3)
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

export default app;