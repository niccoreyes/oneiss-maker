import request from 'supertest';
import express from 'express';
import healthRouter from './health.route';

describe('Health Check API Route', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use('/health', healthRouter);
  });

  test('should return health status', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body).toEqual({
      status: 'OK',
      timestamp: expect.any(String),
      uptime: expect.any(Number)
    });

    // Verify that timestamp is a valid ISO string
    expect(() => new Date(response.body.timestamp)).not.toThrow();
    
    // Verify that uptime is a positive number
    expect(response.body.uptime).toBeGreaterThan(0);
  });
});