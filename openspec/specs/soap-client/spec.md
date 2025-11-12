# SOAP Client

Submit XML payloads to ONEISS SOAP API and handle responses.

## ADDED Requirements

### Requirement: ONEISS API Connection
The system SHALL establish a connection to the ONEISS SOAP API using the WSDL endpoint.

#### Scenario: Successful WSDL connection
- **WHEN** the SOAP client is initialized with the ONEISS WSDL URL
- **THEN** it SHALL connect and parse the WSDL successfully

#### Scenario: Handle Cloudflare protection
- **WHEN** the ONEISS API is protected by Cloudflare
- **THEN** the system SHALL handle Cloudflare challenges appropriately

### Requirement: pushInjuryData Submission
The system SHALL submit XML payloads using the pushInjuryData method.

#### Scenario: Submit valid injury data
- **WHEN** valid XML is submitted via pushInjuryData
- **THEN** the system SHALL receive a response from the ONEISS API

#### Scenario: Handle network errors
- **WHEN** a network error occurs during submission
- **THEN** the system SHALL raise an error with diagnostic information

### Requirement: Response Parsing
The system SHALL parse ONEISS API responses.

#### Scenario: Parse success response (code 104)
- **WHEN** the API returns response code 104
- **THEN** the system SHALL interpret it as successful submission

#### Scenario: Parse service up response (code 100)
- **WHEN** the API returns response code 100
- **THEN** the system SHALL interpret it as service available

#### Scenario: Parse maintenance response (code 101)
- **WHEN** the API returns response code 101
- **THEN** the system SHALL interpret it as service under maintenance

### Requirement: Error Handling
The system SHALL handle SOAP faults and API errors gracefully.

#### Scenario: SOAP fault handling
- **WHEN** a SOAP fault is returned
- **THEN** the system SHALL extract and log error details

#### Scenario: Timeout handling
- **WHEN** the API request times out
- **THEN** the system SHALL retry according to configured policy

### Requirement: Connection Management
The system SHALL manage SOAP connections efficiently.

#### Scenario: Connection reuse
- **WHEN** multiple submissions are made
- **THEN** the system SHALL reuse connections where possible

#### Scenario: Connection cleanup
- **WHEN** SOAP client is shut down
- **THEN** the system SHALL properly close all connections
