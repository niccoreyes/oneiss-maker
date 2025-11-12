import { Router, Request, Response } from 'express';
import configService from '../config/config.service';
import fhirClient from '../core/fhir/fhir-client';
import logger from '../utils/logger';

const router = Router();

// Get all configuration (task 3.3.1)
router.get('/', (req: Request, res: Response) => {
  try {
    const config = configService.getAll();
    // Don't send sensitive information like passwords
    const safeConfig = {
      nodeEnv: config.nodeEnv,
      port: config.port,
      fhirBaseUrl: config.fhirBaseUrl,
      oneissWsdlUrl: config.oneissWsdlUrl,
      oneissEndpointUrl: config.oneissEndpointUrl,
      oneissTestMode: config.oneissTestMode,
      referenceTablesPath: config.referenceTablesPath,
      dbType: config.dbType,
      redisHost: config.redisHost,
      redisPort: config.redisPort,
      facilityCode: config.facilityCode,
      facilityName: config.facilityName,
      facilityType: config.facilityType,
    };
    res.json(safeConfig);
  } catch (error) {
    logger.error(`Error getting config: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to get configuration' });
  }
});

// Get specific config value (task 3.3.2)
router.get('/:key', (req: Request, res: Response) => {
  try {
    const key = req.params.key;
    let value;
    
    switch (key) {
      case 'nodeEnv':
        value = configService.getNodeEnv();
        break;
      case 'port':
        value = configService.getPort();
        break;
      case 'fhirBaseUrl':
        value = configService.getFhirBaseUrl();
        break;
      case 'oneissWsdlUrl':
        value = configService.getOneissWsdlUrl();
        break;
      case 'oneissEndpointUrl':
        value = configService.getOneissEndpointUrl();
        break;
      case 'oneissTestMode':
        value = configService.getOneissTestMode();
        break;
      case 'facilityCode':
        value = configService.getFacilityCode();
        break;
      case 'facilityName':
        value = configService.getFacilityName();
        break;
      default:
        return res.status(404).json({ error: `Configuration key '${key}' not found` });
    }
    
    res.json({ key, value });
  } catch (error) {
    logger.error(`Error getting config key: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to get configuration' });
  }
});

// Update configuration (task 3.3.3) - Note: This is a simplified version
// In a real implementation, this would require more validation and persistence
router.put('/:key', (req: Request, res: Response) => {
  try {
    const key = req.params.key;
    const value = req.body.value;
    
    // In a real implementation, we might update the config service and persist changes
    // For now, we'll just return an error since runtime config changes are complex
    res.status(501).json({ error: 'Runtime configuration updates not implemented' });
  } catch (error) {
    logger.error(`Error updating config: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to update configuration' });
  }
});

// Test FHIR connection (task 3.3.4)
router.post('/test-fhir', async (req: Request, res: Response) => {
  try {
    // Try to make a simple request to the FHIR server to test the connection
    const result = await fhirClient.client.get('/metadata');
    res.json({ 
      success: true, 
      message: 'FHIR connection successful', 
      data: { fhirServer: configService.getFhirBaseUrl() } 
    });
  } catch (error) {
    logger.error(`FHIR connection test failed: ${(error as Error).message}`);
    res.status(500).json({ 
      success: false, 
      message: 'FHIR connection failed', 
      error: (error as Error).message 
    });
  }
});

// Validate all required configs (task 3.3.5)
router.get('/validate', (req: Request, res: Response) => {
  try {
    // In a real implementation, this would run validation checks on all config values
    // For now, we'll just validate that required values are present
    const config = configService.getAll();
    const errors: string[] = [];
    
    if (!config.fhirBaseUrl) errors.push('FHIR_BASE_URL is required');
    if (!config.oneissWsdlUrl) errors.push('ONEISS_WSDL_URL is required');
    if (!config.facilityCode) errors.push('FACILITY_CODE is required');
    
    res.json({
      isValid: errors.length === 0,
      errors,
      configValidations: {
        fhirBaseUrl: !!config.fhirBaseUrl,
        oneissWsdlUrl: !!config.oneissWsdlUrl,
        facilityCode: !!config.facilityCode,
      }
    });
  } catch (error) {
    logger.error(`Config validation failed: ${(error as Error).message}`);
    res.status(500).json({ error: 'Configuration validation failed' });
  }
});

export default router;