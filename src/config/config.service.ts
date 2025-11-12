import { IsString, IsNumber, IsBoolean, IsUrl, validateOrReject } from 'class-validator';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export interface Config {
  nodeEnv: string;
  port: number;
  fhirBaseUrl: string;
  fhirApiKey?: string;
  oneissWsdlUrl: string;
  oneissEndpointUrl: string;
  oneissTestMode: boolean;
  referenceTablesPath: string;
  dbType: string;
  dbPath?: string;
  dbHost?: string;
  dbPort?: number;
  dbName?: string;
  dbUser?: string;
  dbPassword?: string;
  redisHost: string;
  redisPort: number;
  redisPassword?: string;
  facilityCode: string;
  facilityName: string;
  facilityType: string;
}

export class ConfigService {
  private config: Config;

  constructor() {
    this.config = {
      nodeEnv: process.env.NODE_ENV || 'development',
      port: parseInt(process.env.PORT || '3000', 10),
      fhirBaseUrl: process.env.FHIR_BASE_URL || '',
      fhirApiKey: process.env.FHIR_API_KEY,
      oneissWsdlUrl: process.env.ONEISS_WSDL_URL || '',
      oneissEndpointUrl: process.env.ONEISS_ENDPOINT_URL || '',
      oneissTestMode: process.env.ONEISS_TEST_MODE === 'true',
      referenceTablesPath: process.env.REFERENCE_TABLES_PATH || './reference-tables',
      dbType: process.env.DB_TYPE || 'sqlite',
      dbPath: process.env.DB_PATH,
      dbHost: process.env.DB_HOST,
      dbPort: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
      dbName: process.env.DB_NAME,
      dbUser: process.env.DB_USER,
      dbPassword: process.env.DB_PASSWORD,
      redisHost: process.env.REDIS_HOST || 'localhost',
      redisPort: parseInt(process.env.REDIS_PORT || '6379', 10),
      redisPassword: process.env.REDIS_PASSWORD,
      facilityCode: process.env.FACILITY_CODE || '',
      facilityName: process.env.FACILITY_NAME || '',
      facilityType: process.env.FACILITY_TYPE || '',
    };

    // Validate configuration
    this.validateConfig();
  }

  private validateConfig(): void {
    // Create a temporary object to validate with class-validator
    class ValidationConfig implements Config {
      @IsString()
      nodeEnv!: string;
      
      @IsNumber()
      port!: number;
      
      @IsString()
      @IsUrl()
      fhirBaseUrl!: string;
      
      @IsString()
      @IsUrl()
      oneissWsdlUrl!: string;
      
      @IsString()
      @IsUrl()
      oneissEndpointUrl!: string;
      
      @IsBoolean()
      oneissTestMode!: boolean;
      
      @IsString()
      referenceTablesPath!: string;
      
      @IsString()
      dbType!: string;
      
      @IsString()
      redisHost!: string;
      
      @IsNumber()
      redisPort!: number;
      
      @IsString()
      facilityCode!: string;
      
      @IsString()
      facilityName!: string;
      
      @IsString()
      facilityType!: string;
    }

    const validationConfig = new ValidationConfig();
    Object.assign(validationConfig, this.config);

    validateOrReject(validationConfig)
      .then(() => {
        // Configuration is valid
      })
      .catch(errors => {
        console.error('Configuration validation errors:', errors);
        throw new Error(`Configuration validation failed: ${errors.map((e: any) => e.toString()).join(', ')}`);
      });
  }

  getPort(): number {
    return this.config.port;
  }

  getNodeEnv(): string {
    return this.config.nodeEnv;
  }

  getFhirBaseUrl(): string {
    return this.config.fhirBaseUrl;
  }

  getFhirApiKey(): string | undefined {
    return this.config.fhirApiKey;
  }

  getOneissWsdlUrl(): string {
    return this.config.oneissWsdlUrl;
  }

  getOneissEndpointUrl(): string {
    return this.config.oneissEndpointUrl;
  }

  getOneissTestMode(): boolean {
    return this.config.oneissTestMode;
  }

  getReferenceTablesPath(): string {
    return this.config.referenceTablesPath;
  }

  getDbType(): string {
    return this.config.dbType;
  }

  getDbPath(): string | undefined {
    return this.config.dbPath;
  }

  getDbHost(): string | undefined {
    return this.config.dbHost;
  }

  getDbPort(): number | undefined {
    return this.config.dbPort;
  }

  getDbName(): string | undefined {
    return this.config.dbName;
  }

  getDbUser(): string | undefined {
    return this.config.dbUser;
  }

  getDbPassword(): string | undefined {
    return this.config.dbPassword;
  }

  getRedisHost(): string {
    return this.config.redisHost;
  }

  getRedisPort(): number {
    return this.config.redisPort;
  }

  getRedisPassword(): string | undefined {
    return this.config.redisPassword;
  }

  getFacilityCode(): string {
    return this.config.facilityCode;
  }

  getFacilityName(): string {
    return this.config.facilityName;
  }

  getFacilityType(): string {
    return this.config.facilityType;
  }

  // Getter for the entire config object (useful for testing)
  getAll(): Config {
    return { ...this.config };
  }
}

// Create and export a singleton instance
const configService = new ConfigService();
export default configService;