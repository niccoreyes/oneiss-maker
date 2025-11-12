# Web UI

React-based web interface for managing transformations, viewing job status, and configuration.

## ADDED Requirements

### Requirement: Transformation Trigger UI
The web UI SHALL provide an interface to trigger FHIR-to-OneISS transformations.

#### Scenario: Trigger single resource transformation
- **GIVEN** the user is on the transformation page
- **WHEN** they enter a FHIR resource ID and click "Start Transformation"
- **THEN** the UI SHALL call the API and display the created job ID

#### Scenario: Trigger batch transformation
- **GIVEN** the user is on the batch transformation page
- **WHEN** they enter a date range or upload a list of resource IDs
- **THEN** the UI SHALL create a batch job and display job details

#### Scenario: Select transformation mode
- **GIVEN** the user is triggering a transformation
- **WHEN** they select "Test Mode" (dry run) or "Live Mode" (submit to ONEISS)
- **THEN** the system SHALL run in the selected mode

### Requirement: Job Status Dashboard
The web UI SHALL display a dashboard for monitoring transformation jobs.

#### Scenario: View all jobs
- **GIVEN** the user navigates to the jobs dashboard
- **WHEN** the page loads
- **THEN** the UI SHALL show a table of recent jobs with status, timestamps, and progress

#### Scenario: Real-time status updates
- **GIVEN** a job is running
- **WHEN** the user is viewing the job details page
- **THEN** the UI SHALL poll the API and update status, progress, and logs in real-time

#### Scenario: Filter jobs by status
- **GIVEN** the jobs dashboard is displayed
- **WHEN** the user selects a status filter (e.g., "Running")
- **THEN** the UI SHALL show only jobs with that status

### Requirement: Job Details View
The web UI SHALL provide a detailed view for individual jobs.

#### Scenario: View job details
- **GIVEN** a job ID exists
- **WHEN** the user clicks on a job or navigates to /jobs/:id
- **THEN** the UI SHALL display detailed information: status, FHIR resources, transformation result, errors

#### Scenario: View transformation output
- **GIVEN** a job completed successfully
- **WHEN** the user views the job details
- **THEN** they SHALL be able to see/download the generated ONEISS XML

#### Scenario: View error logs
- **GIVEN** a job failed
- **WHEN** the user views the job details
- **THEN** they SHALL see error messages and stack traces (with PHI redacted)

### Requirement: Configuration Management UI
The web UI SHALL provide an interface for viewing and updating system configuration.

#### Scenario: View current configuration
- **GIVEN** the user has admin access
- **WHEN** they navigate to the configuration page
- **THEN** the UI SHALL display current configuration values (FHIR URL, ONEISS endpoint, facility number, etc.)

#### Scenario: Update configuration
- **WHEN** the user changes configuration values and saves
- **THEN** the UI SHALL validate and update the configuration

#### Scenario: Test connections
- **GIVEN** the user is on the configuration page
- **WHEN** they click "Test FHIR Connection"
- **THEN** the UI SHALL verify connectivity and show success/error

### Requirement: Reference Table Management UI
The web UI SHALL provide interfaces for managing reference table CSV files.

#### Scenario: Upload reference table CSV
- **GIVEN** the user is on the reference tables page
- **WHEN** they upload a new CSV file for a reference table
- **THEN** the system SHALL validate the format and replace the existing table

#### Scenario: View reference table contents
- **WHEN** the user selects a reference table
- **THEN** the UI SHALL display the table contents in a searchable grid

### Requirement: FHIR Resource Browser
The web UI SHALL provide a browser for viewing FHIR resources.

#### Scenario: Search FHIR resources
- **GIVEN** the user is on the FHIR browser page
- **WHEN** they enter search criteria (patient name, date range, etc.)
- **THEN** the UI SHALL display matching resources with their details

#### Scenario: Select resources for transformation
- **GIVEN** the user has searched for resources
- **WHEN** they select resources and click "Transform Selected"
- **THEN** the UI SHALL create a job for those specific resources

### Requirement: Error Notifications
The web UI SHALL display error notifications for failed operations.

#### Scenario: Show API error notification
- **WHEN** an API call fails
- **THEN** the UI SHALL display a toast or banner with the error message

#### Scenario: Show validation errors
- **WHEN** the user enters invalid data
- **THEN** the UI SHALL show field-level validation errors
