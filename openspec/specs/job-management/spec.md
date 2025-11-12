# Job Management

Track and manage FHIR-to-OneISS transformation jobs with status monitoring and history.

## ADDED Requirements

### Requirement: Job Creation
The system SHALL create a transformation job when a transformation is requested via the API or CLI.

#### Scenario: Create job from UI request
- **WHEN** a POST /api/transform request is received with FHIR resource IDs
- **THEN** the system SHALL create a job with unique ID, CREATED status, and timestamp

#### Scenario: Create job from CLI/batch script
- **WHEN** a transformation script is executed with resource parameters
- **THEN** it SHALL create a job and return the job ID for tracking

### Requirement: Job Status Tracking
The system SHALL track and report job status throughout the transformation lifecycle.

#### Scenario: Track job status states
- **GIVEN** a job has been created
- **WHEN** the transformation progresses through stages (CREATED → RUNNING → COMPLETED/FAILED)
- **THEN** the system SHALL update the status at each stage

#### Scenario: Get job status via API
- **WHEN** GET /api/jobs/:id is called
- **THEN** the system SHALL return the current status (CREATED, RUNNING, COMPLETED, FAILED) with progress percentage

### Requirement: Job Listing and History
The system SHALL maintain a history of transformation jobs with filtering capabilities.

#### Scenario: List all jobs
- **WHEN** GET /api/jobs is called
- **THEN** the system SHALL return a list of recent jobs with their status and metadata

#### Scenario: Filter jobs by status
- **WHEN** GET /api/jobs?status=COMPLETED is called
- **THEN** the system SHALL return only completed jobs

#### Scenario: Filter jobs by date range
- **WHEN** GET /api/jobs?start=2025-01-01&end=2025-01-31 is called
- **THEN** the system SHALL return jobs within that date range

### Requirement: Job Cancellation
The system SHALL allow cancellation of running jobs.

#### Scenario: Cancel running job
- **WHEN** POST /api/jobs/:id/cancel is called on a RUNNING job
- **THEN** the system SHALL stop the transformation and set status to CANCELLED

### Requirement: Job Result Storage
The system SHALL store transformation results and error logs for each job.

#### Scenario: Store successful result
- **WHEN** a job completes successfully
- **THEN** the system SHALL store the submitted ONEISS XML or response

#### Scenario: Store error logs
- **WHEN** a job fails
- **THEN** the system SHALL store error messages and stack traces (without PHI)

#### Scenario: Retrieve job results
- **WHEN** GET /api/jobs/:id/result is called
- **THEN** the system SHALL return the transformation result or error details

### Requirement: Batch Job Support
The system SHALL support creating jobs for batch transformations (multiple FHIR resources).

#### Scenario: Batch job creation
- **WHEN** a transformation request includes multiple FHIR resource IDs or a date range
- **THEN** the system SHALL create a batch job that processes all resources

#### Scenario: Track batch progress
- **WHEN** a batch job is running
- **THEN** the system SHALL report progress (e.g., 45/100 resources processed)
