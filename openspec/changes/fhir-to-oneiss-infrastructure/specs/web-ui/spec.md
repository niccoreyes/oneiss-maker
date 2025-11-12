## ADDED Requirements

### Requirement: React Frontend with Vite
The web UI MUST be built using React with Vite as the build tool.

#### Scenario: Vite development server
- **WHEN** running npm run dev in the client directory
- **THEN** the Vite development server SHALL start on port 3000

#### Scenario: Production build
- **WHEN** running npm run build
- **THEN** Vite SHALL create an optimized production build

### Requirement: API Integration
The web UI MUST integrate with backend API using fetch or axios.

#### Scenario: Handle API errors
- **WHEN** an API call fails with error
- **THEN** the UI SHALL display an error message to the user

### Requirement: Real-Time Updates
The web UI MUST provide real-time updates for running jobs.

#### Scenario: Websocket or polling implementation
- **GIVEN** a job is running
- **WHEN** the user is viewing the job details page
- **THEN** the UI SHALL update status and progress every 5 seconds via polling
