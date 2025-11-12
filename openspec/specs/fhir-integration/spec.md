# FHIR Integration

FHIR client for retrieving resources from the HAPI FHIR R4 server.

## ADDED Requirements

### Requirement: FHIR Server Connection
The system SHALL establish a connection to the FHIR R4 server at the configured endpoint.

#### Scenario: Successful connection
- **WHEN** the FHIR client is initialized with a valid endpoint URL
- **THEN** it SHALL connect to the HAPI FHIR server successfully

#### Scenario: Connection failure
- **WHEN** the FHIR client cannot reach the server
- **THEN** it SHALL raise an error with diagnostic information

### Requirement: Patient Resource Retrieval
The system SHALL retrieve Patient resources by ID or search parameters from the FHIR server.

#### Scenario: Get patient by ID
- **WHEN** a patient ID is provided
- **THEN** the system SHALL return the complete Patient resource

#### Scenario: Search patients by parameters
- **WHEN** search parameters (e.g., name, identifier) are provided
- **THEN** the system SHALL return matching Patient resources

### Requirement: Encounter Resource Retrieval
The system SHALL retrieve Encounter resources with support for date range filtering.

#### Scenario: Get encounters by date range
- **WHEN** a start and end date are provided
- **THEN** the system SHALL return all Encounters within that period

#### Scenario: Include related resources
- **WHEN** encounters are retrieved with `_include` parameters
- **THEN** the system SHALL return the encounters with related resources (e.g., Patient, Location)

### Requirement: Condition Resource Retrieval
The system SHALL retrieve Condition resources filtered by patient and clinical status.

#### Scenario: Get active conditions for patient
- **WHEN** a patient ID is provided
- **THEN** the system SHALL return active conditions for that patient

### Requirement: Observation Resource Retrieval
The system SHALL retrieve Observation resources by patient and observation code.

#### Scenario: Get injury-related observations
- **WHEN** a patient ID and injury codes are provided
- **THEN** the system SHALL return matching observations

### Requirement: Resource Bundle Support
The system SHALL handle FHIR Bundles containing multiple related resources.

#### Scenario: Parse resource bundle
- **WHEN** a FHIR Bundle is retrieved
- **THEN** the system SHALL extract and organize individual resources
