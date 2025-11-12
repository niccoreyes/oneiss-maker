import app, { initializeServices } from './server';
import configService from './config/config.service';
import logger from './utils/logger';

async function startServer() {
  try {
    // Initialize services
    await initializeServices();
    
    const PORT = configService.getPort();
    const server = app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${configService.getNodeEnv()}`);
    });

    // Graceful shutdown (task 1.6.5)
    process.on('SIGTERM', () => {
      logger.info('SIGTERM received, shutting down gracefully');
      server.close(() => {
        logger.info('Process terminated');
      });
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT received, shutting down gracefully');
      server.close(() => {
        logger.info('Process terminated');
      });
    });
  } catch (error) {
    logger.error(`Failed to start server: ${(error as Error).message}`);
    process.exit(1);
  }
}

startServer();

// Export for testing purposes
export default async () => {
  await initializeServices();
};