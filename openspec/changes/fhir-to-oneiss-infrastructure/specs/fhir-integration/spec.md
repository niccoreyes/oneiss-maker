## ADDED Requirements

### Requirement: FHIR R4 Compatibility
The FHIR integration components MUST be compatible with FHIR R4 specification.

#### Scenario: R4 resource parsing
- **WHEN** FHIR R4 resources are retrieved from the HAPI FHIR server
- **THEN** the system SHALL successfully parse and validate resource structures

#### Scenario: R4 search parameters
- **WHEN** searching for resources using R4-compliant search parameters
- **THEN** the system SHALL construct queries according to FHIR R4 specification

### Requirement: Resource Bundle Processing
The FHIR integration MUST handle FHIR Bundles containing multiple related resources.

#### Scenario: Extract resources from bundle
- **WHEN** a FHIR Bundle containing Patient, Encounter, Condition, and Observation resources is retrieved
- **THEN** the system SHALL extract and organize each resource type correctly

#### Scenario: Handle included resources
- **WHEN** a search query includes the `_include` parameter for related resources
- **THEN** the system SHALL retrieve and attach related resources to the results

### Requirement: HAPI FHIR Server Support
The FHIR integration MUST be tested and validated against HAPI FHIR Server 8.2.0.

#### Scenario: Connect to cdr.fhirlab.net
- **WHEN** the FHIR client is configured with https://cdr.fhirlab.net/fhir endpoint
- **THEN** it SHALL successfully connect and retrieve resources

#### Scenario: No authentication required
- **WHEN** accessing the FHIR server
- **THEN** the system SHALL not require API keys or authentication tokens
