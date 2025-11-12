## ADDED Requirements

### Requirement: Transformation Control
The system SHALL provide a user interface to start the FHIR to OneISS transformation.

#### Scenario: User starts a transformation
- **GIVEN** the user is on the main application page
- **WHEN** the user clicks the "Start Transformation" button
- **THEN** the application SHALL send a request to the backend API to start the job.

### Requirement: Display Transformation Status
The system SHALL display the current status of the transformation job.

#### Scenario: User views job status
- **GIVEN** a transformation job is running
- **WHEN** the user is on the main application page
- **THEN** the application SHALL display the current job status (e.g., "Running", "Completed", "Failed").
