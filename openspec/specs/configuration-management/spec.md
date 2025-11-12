# Configuration Management

Manage system configuration including FHIR endpoints, ONEISS settings, and facility information.

## ADDED Requirements

### Requirement: Configuration Storage
The system SHALL store configuration in environment-based configuration files.

#### Scenario: Load configuration at startup
- **WHEN** the application starts
- **THEN** it SHALL load configuration from environment variables and config files

#### Scenario: Support environment-specific configs
- **WHEN** running in development vs production environment
- **THEN** the system SHALL use appropriate configuration values for each environment

### Requirement: FHIR Server Configuration
The system SHALL allow configuration of FHIR server connection parameters.

#### Scenario: Configure FHIR endpoint URL
- **GIVEN** the FHIR_SERVER_URL is set to https://cdr.fhirlab.net/fhir
- **WHEN** the FHIR client is initialized
- **THEN** it SHALL connect to the configured endpoint

#### Scenario: Configure FHIR timeout
- **GIVEN** FHIR_TIMEOUT is configured
- **WHEN** making FHIR API calls
- **THEN** the system SHALL respect the timeout setting

### Requirement: ONEISS API Configuration
The system SHALL allow configuration of ONEISS SOAP API parameters.

#### Scenario: Configure ONEISS WSDL URL
- **GIVEN** ONEISS_WSDL_URL is configured
- **WHEN** the SOAP client is initialized
- **THEN** it SHALL use the configured WSDL endpoint

#### Scenario: Configure facility number
- **GIVEN** ONEISS_FACILITY_NO is set
- **WHEN** generating ONEISS XML
- **THEN** the facility number SHALL be included in the submission

#### Scenario: Configure Cloudflare handling
- **GIVEN** Cloudflare challenge parameters are configured
- **WHEN** connecting to ONEISS API
- **THEN** the system SHALL handle Cloudflare protection accordingly

### Requirement: Reference Tables Configuration
The system SHALL allow configuration of reference table CSV paths.

#### Scenario: Configure reference table directory
- **GIVEN** REFERENCE_TABLES_PATH is set to ./reference-tables
- **WHEN** the reference table service loads
- **THEN** it SHALL read CSV files from that directory

### Requirement: Transformation Configuration
The system SHALL allow configuration of transformation behavior.

#### Scenario: Configure batch size
- **GIVEN** BATCH_SIZE is set to 50
- **WHEN** processing batch jobs
- **THEN** the system SHALL process resources in batches of 50

#### Scenario: Configure validation mode
- **GIVEN** ENABLE_VALIDATION is set to true
- **WHEN** generating ONEISS parameters
- **THEN** the system SHALL validate required fields

### Requirement: Logging Configuration
The system SHALL allow configuration of logging levels and destinations.

#### Scenario: Configure log level
- **GIVEN** LOG_LEVEL is set to 'info'
- **WHEN** the system logs messages
- **THEN** it SHALL log at info level and above (warn, error, fatal)

#### Scenario: Configure PHI redaction
- **GIVEN** REDACT_PHI is set to true
- **WHEN** logging error messages
- **THEN** the system SHALL redact patient names, IDs, and other PHI

### Requirement: Configuration Validation
The system SHALL validate required configuration on startup.

#### Scenario: Validate required config present
- **WHEN** required configurations (FHIR URL, ONEISS WSDL, facility number) are set
- **THEN** the system SHALL start successfully

#### Scenario: Detect missing required config
- **WHEN** required configuration is missing
- **THEN** the system SHALL fail fast with clear error messages
