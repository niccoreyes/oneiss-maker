import { Router, Request, Response } from 'express';

const router = Router();

// Health check endpoint (task 1.6.2)
router.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    message: 'ONEISS Transformation Service is running'
  });
});

export default router;