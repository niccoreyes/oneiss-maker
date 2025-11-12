import fs from 'fs';
import path from 'path';
import configService from './config.service';

// Mock environment variables
const originalEnv = { ...process.env };

describe('ConfigService', () => {
  beforeEach(() => {
    // Reset environment to original state before each test
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    // Restore environment after each test
    process.env = originalEnv;
  });

  test('should load configuration from environment variables', () => {
    // Set up some test environment variables
    process.env.FHIR_BASE_URL = 'http://test-fhir-server.com';
    process.env.ONEISS_WSDL_URL = 'http://test-oneiss.com/wsdl';
    process.env.ONEISS_ENDPOINT_URL = 'http://test-oneiss.com/endpoint';
    process.env.REFERENCE_TABLES_PATH = './test-reference-tables';
    process.env.PORT = '8080';
    
    // Create a new instance to pick up the environment variables
    const testConfigService = new (require('./config.service').default.constructor)();
    
    expect(testConfigService.getFhirBaseUrl()).toBe('http://test-fhir-server.com');
    expect(testConfigService.getOneissWsdlUrl()).toBe('http://test-oneiss.com/wsdl');
    expect(testConfigService.getOneissEndpointUrl()).toBe('http://test-oneiss.com/endpoint');
    expect(testConfigService.getReferenceTablesPath()).toBe('./test-reference-tables');
    expect(testConfigService.getPort()).toBe(8080);
  });

  test('should use default values when environment variables are not set', () => {
    // Ensure environment variables are not set
    delete process.env.FHIR_BASE_URL;
    delete process.env.ONEISS_WSDL_URL;
    delete process.env.ONEISS_ENDPOINT_URL;
    delete process.env.REFERENCE_TABLES_PATH;
    delete process.env.PORT;
    
    // Create a new instance to pick up the environment variables
    const testConfigService = new (require('./config.service').default.constructor)();
    
    // We expect the config service to handle missing values appropriately
    // For now, testing that it doesn't crash when accessing methods
    expect(() => testConfigService.getFhirBaseUrl()).not.toThrow();
    expect(() => testConfigService.getOneissWsdlUrl()).not.toThrow();
    expect(() => testConfigService.getOneissEndpointUrl()).not.toThrow();
    expect(() => testConfigService.getReferenceTablesPath()).not.toThrow();
    expect(() => testConfigService.getPort()).not.toThrow();
  });

  test('should validate required configuration values', () => {
    // Testing the validation function directly since it's not exposed publicly
    // We'll test by setting up required values and checking that no errors are thrown
    process.env.FHIR_BASE_URL = 'http://valid-fhir-server.com';
    process.env.ONEISS_WSDL_URL = 'http://valid-oneiss.com/wsdl';
    process.env.ONEISS_ENDPOINT_URL = 'http://valid-oneiss.com/endpoint';
    process.env.REFERENCE_TABLES_PATH = './reference-tables';
    
    // Create a new instance to pick up the environment variables
    const testConfigService = new (require('./config.service').default.constructor)();
    
    // Test that we can get the values without error
    expect(testConfigService.getFhirBaseUrl()).toBe('http://valid-fhir-server.com');
    expect(testConfigService.getOneissWsdlUrl()).toBe('http://valid-oneiss.com/wsdl');
    expect(testConfigService.getOneissEndpointUrl()).toBe('http://valid-oneiss.com/endpoint');
    expect(testConfigService.getReferenceTablesPath()).toBe('./reference-tables');
  });
  
  test('should handle API key configuration properly', () => {
    process.env.FHIR_API_KEY = 'test-api-key';
    
    // Create a new instance to pick up the environment variables
    const testConfigService = new (require('./config.service').default.constructor)();
    
    expect(testConfigService.getFhirApiKey()).toBe('test-api-key');
    
    // Test with no API key
    delete process.env.FHIR_API_KEY;
    expect(testConfigService.getFhirApiKey()).toBeUndefined();
  });
  
  test('should handle test mode configuration', () => {
    process.env.ONEISS_TEST_MODE = 'true';
    
    // Create a new instance to pick up the environment variables
    const testConfigService = new (require('./config.service').default.constructor)();
    
    expect(testConfigService.getOneissTestMode()).toBe(true);
    
    // Test with false value
    process.env.ONEISS_TEST_MODE = 'false';
    expect(testConfigService.getOneissTestMode()).toBe(false);
    
    // Test with no value (should default to false)
    delete process.env.ONEISS_TEST_MODE;
    expect(testConfigService.getOneissTestMode()).toBe(false);
  });
});