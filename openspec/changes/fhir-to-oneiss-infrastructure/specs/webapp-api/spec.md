## ADDED Requirements

### Requirement: Trigger Transformation
The system SHALL provide an API endpoint to trigger the FHIR to OneISS transformation.

#### Scenario: Start transformation job
- **GIVEN** a user wants to start a transformation
- **WHEN** a POST request is sent to `/api/transform`
- **THEN** the system SHALL start the transformation process
- **AND** respond with a `202 Accepted` status code.

### Requirement: Transformation Status
The system SHALL provide an API endpoint to check the status of a transformation.

#### Scenario: Check job status
- **GIVEN** a transformation job is in progress
- **WHEN** a GET request is sent to `/api/transform/status`
- **THEN** the system SHALL return the current status of the job (e.g., "running", "completed", "failed").
