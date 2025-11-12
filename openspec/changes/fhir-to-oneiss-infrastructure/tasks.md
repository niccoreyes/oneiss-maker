# Tasks: FHIR to OneISS Infrastructure

## Phase 1: Project Setup & Foundation (Week 1)

### 1.1. Repository and Tooling
- [ ] 1.1.1. Initialize monorepo with npm workspaces or separate packages for backend/client
- [ ] 1.1.2. Set up TypeScript configuration (strict mode) for both backend and frontend
- [ ] 1.1.3. Configure ESLint and Prettier for code quality
- [ ] 1.1.4. Set up Git hooks for pre-commit linting/testing
- [ ] 1.1.5. Create README with setup instructions

### 1.2. Backend Directory Structure
```
- [ ] 1.2.1. mkdir -p src/{api,core,config,utils,jobs}
- [ ] 1.2.2. mkdir -p src/core/{fhir,reference-tables,mapping,xml,soap}
- [ ] 1.2.3. Create .env.example file with all configuration options
- [ ] 1.2.4. Create tsconfig.json with strict settings
- [ ] 1.2.5. Create proper .gitignore (node_modules, .env, build, dist)
```

### 1.3. Frontend Setup with Vite
```
- [ ] 1.3.1. npm create vite@latest client -- --template react-ts
- [ ] 1.3.2. Configure Vite proxy for API calls in development
- [ ] 1.3.3. Set up React Router with basic routes (/, /jobs, /jobs/:id, /config, /fhir-browser)
- [ ] 1.3.4. Install UI library (shadcn/ui or Material-UI)
- [ ] 1.3.5. Install Axios and React Query
- [ ] 1.3.6. Create shared API client module
- [ ] 1.3.7. Set up CSS framework (Tailwind, CSS Modules, or Styled Components)
```

### 1.4. Database and Infrastructure
- [ ] 1.4.1. Choose database: SQLite for dev, PostgreSQL for production
- [ ] 1.4.2. Install and configure database client (sqlite3 or pg)
- [ ] 1.4.3. Create database schema (jobs, config tables)
- [ ] 1.4.4. Set up database migration system (or manual schema versioning)
- [ ] 1.4.5. Install and configure Redis for job queue (or use file-based queue for simple setup)
- [ ] 1.4.6. Install BullMQ or BeeQueue for job management

### 1.5. Initial Dependencies
```bash
# Backend dependencies
- [ ] 1.5.1. npm install express cors helmet dotenv
- [ ] 1.5.2. npm install -D typescript @types/node @types/express ts-node nodemon
- [ ] 1.5.3. npm install fhir/r4 xml2js csv-parser
- [ ] 1.5.4. npm install soap strong-soap
- [ ] 1.5.5. npm install winston pino (logging)
- [ ] 1.5.6. npm install class-validator class-transformer

# Job queue
- [ ] 1.5.7. npm install bullmq ioredis

# Frontend dependencies
- [ ] 1.5.8. npm install @tanstack/react-query axios react-router-dom
- [ ] 1.5.9. npm install @mui/material @emotion/react @emotion/styled (if using MUI)
```

### 1.6. Basic Express Server Setup
- [ ] 1.6.1. Create Express app with middleware (cors, helmet, body-parser, logging)
- [ ] 1.6.2. Set up health check endpoint (`GET /health`)
- [ ] 1.6.3. Add global error handler middleware
- [ ] 1.6.4. Set up request logging (Winston or Morgan)
- [ ] 1.6.5. Configure graceful shutdown (SIGTERM/SIGINT handlers)
- [ ] 1.6.6. Add API versioning (e.g., /api/v1)

### 1.7. Test Setup
- [ ] 1.7.1. Install Jest and testing libraries: npm install -D jest @types/jest ts-jest
- [ ] 1.7.2. Configure Jest for TypeScript
- [ ] 1.7.3. Add test script to package.json
- [ ] 1.7.4. Create first unit test (health check endpoint)

## Phase 2: Core Services Implementation (Week 2)

### 2.1. Configuration Management Service
- [ ] 2.1.1. Create `src/config/config.service.ts` to load and validate configuration
- [ ] 2.1.2. Support loading from .env file
- [ ] 2.1.3. Define configuration interface (FHIR, ONEISS, reference tables, etc.)
- [ ] 2.1.4. Create config validation schema (Joi or class-validator)
- [ ] 2.1.5. Add method to get config values with type safety
- [ ] 2.1.6. Write unit tests for config service

### 2.2. FHIR Client
- [ ] 2.2.1. Create `src/core/fhir/fhir-client.ts`
- [ ] 2.2.2. Implement `getPatient(id: string)` method
- [ ] 2.2.3. Implement `searchPatients(params)` method
- [ ] 2.2.4. Implement `getEncounter(id)` method
- [ ] 2.2.5. Implement `searchEncountersByDateRange(start, end)` method
- [ ] 2.2.6. Implement `getConditions(patientId, status)` method
- [ ] 2.2.7. Implement `getObservations(patientId, codes)` method
- [ ] 2.2.8. Implement `getResourceBundle(resourceIds: string[])` for batch retrieval
- [ ] 2.2.9. Add error handling for FHIR API errors
- [ ] 2.2.10. Write unit tests with mock FHIR responses

### 2.3. Reference Table Service
- [ ] 2.3.1. Create `src/core/reference-tables/reference-table.service.ts`
- [ ] 2.3.2. Implement CSV loader with streaming parser
- [ ] 2.3.3. Load all CSV files from REFERENCE_TABLES_PATH on startup
- [ ] 2.3.4. Cache data in memory using Maps for O(1) lookup
- [ ] 2.3.5. Implement `lookupRegionCode(name: string)` method
- [ ] 2.3.6. Implement `lookupProvinceCode(name: string)` method
- [ ] 2.3.7. Implement `lookupCityCode(name: string)` method
- [ ] 2.3.8. Implement generic `lookupCode(table, value)` method
- [ ] 2.3.9. Implement `getYesNoValue(condition: boolean)` helper
- [ ] 2.3.10. Add error handling for missing/invalid CSV files
- [ ] 2.3.11. Write unit tests for lookup methods

### 2.4. FHIR-to-ONEISS Mappers

#### 2.4.1. Patient Mapper
- [ ] 2.4.1.1. Create `mapPatient(fhirPatient) => Partial<OneissParams>`
- [ ] 2.4.1.2. Map name fields (split text into first, middle, last)
- [ ] 2.4.1.3. Map gender to sex code using reference table lookup
- [ ] 2.4.1.4. Map birth date (format: YYYY-MM-DD)
- [ ] 2.4.1.5. Map address to region/province/city codes
- [ ] 2.4.1.6. Map identifiers (PhilHealth, etc.)
- [ ] 2.4.1.7. Write unit tests

#### 2.4.2. Encounter Mapper
- [ ] 2.4.2.1. Create `mapEncounter(fhirEncounter) => Partial<OneissParams>`
- [ ] 2.4.2.2. Map consultation date/time (Encounter_Date, Encounter_Time)
- [ ] 2.4.2.3. Extract injury datetime from FHIR extensions if present
- [ ] 2.4.2.4. Map date_report and time_report (when reported)
- [ ] 2.4.2.5. Write unit tests

#### 2.4.3. Condition Mapper
- [ ] 2.4.3.1. Create `mapCondition(fhirCondition) => Partial<OneissParams>`
- [ ] 2.4.3.2. Map diagnosis text to Diagnosis field
- [ ] 2.4.3.3. Implement ICD-10 code splitting logic
  - Nature of injury: codes NOT starting with V, W, X, Y
  - External cause: codes starting with V, W, X, Y
- [ ] 2.4.3.4. Map to icd_10_nature_er and icd_10_external_er fields
- [ ] 2.4.3.5. Handle multiple conditions
- [ ] 2.4.3.6. Write unit tests

#### 2.4.4. Observation Mapper (selectively implement high-priority fields)
- [ ] 2.4.4.1. Create `mapObservations(fhirObservations[]) => Partial<OneissParams>`
- [ ] 2.4.4.2. Map injury intent (inj_intent_code) from observation.code
- [ ] 2.4.4.3. Map external causes Y/N flags (ext_gun, ext_fall, ext_burn, etc.)
- [ ] 2.4.4.4. Map nature of injury Y/N flags (noi_fracture, noi_burn, etc.)
- [ ] 2.4.4.5. Map risk factors (risk_alcliq, risk_sleep, etc.)
- [ ] 2.4.4.6. Map safety devices (safe_helmet, safe_seatbelt, etc.)
- [ ] 2.4.4.7. Write unit tests

#### 2.4.5. Merge and Validate
- [ ] 2.4.5.1. Create `mergeParams(...partials)` to combine all mapper outputs
- [ ] 2.4.5.2. Implement `validateRequiredFields(params)` for 11 required fields
- [ ] 2.4.5.3. Add type validation (dates, numbers, codes)
- [ ] 2.4.5.4. Write integration test for complete mapping flow

### 2.5. XML Generator
- [ ] 2.5.1. Create `src/core/xml/xml-generator.ts`
- [ ] 2.5.2. Design XML template for SOAP envelope with pushInjuryData
- [ ] 2.5.3. Implement parameter serialization (148 fields)
- [ ] 2.5.4. Add XML escaping for special characters
- [ ] 2.5.5. Implement XML generation with proper namespaces
- [ ] 2.5.6. Write snapshot tests for XML output

### 2.6. SOAP Client
- [ ] 2.6.1. Create `src/core/soap/soap-client.ts`
- [ ] 2.6.2. Initialize SOAP client from WSDL URL
- [ ] 2.6.3. Implement `pushInjuryData(xml: string)` method
- [ ] 2.6.4. Handle Cloudflare protection (custom headers or challenge solving)
- [ ] 2.6.5. Parse response codes (100, 101, 104)
- [ ] 2.6.6. Add error handling for network failures
- [ ] 2.6.7. Write integration tests with mock SOAP server

### 2.7. Job Management Service
- [ ] 2.7.1. Create `src/jobs/job.service.ts`
- [ ] 2.7.2. Implement `createJob(params)` - stores job in DB and queue
- [ ] 2.7.3. Implement `getJob(id)` - retrieves job status and details
- [ ] 2.7.4. Implement `listJobs(filters)` - with pagination and filtering
- [ ] 2.7.5. Implement `updateJobStatus(id, status, progress)`
- [ ] 2.7.6. Implement job worker that processes queue
- [ ] 2.7.7. Implement `cancelJob(id)` for running jobs
- [ ] 2.7.8. Store transformation results and error logs
- [ ] 2.7.9. Handle batch job splitting and progress tracking
- [ ] 2.7.10. Write unit tests for job lifecycle

### 2.8. Core Transformation Service
- [ ] 2.8.1. Create `src/core/transform.service.ts`
- [ ] 2.8.2. Orchestrate the transformation pipeline:
  1. Extract FHIR resources via FHIR client
  2. Transform using mappers
  3. Validate required fields
  4. Generate XML
  5. Submit to ONEISS API (or skip in test mode)
  6. Store results in job record
- [ ] 2.8.3. Add comprehensive error handling and logging
- [ ] 2.8.4. Implement test mode (skip SOAP submission, validate only)
- [ ] 2.8.5. Write integration test for full flow

## Phase 3: Backend API Implementation (Week 3)

### 3.1. Jobs API
- [ ] 3.1.1. Create `POST /api/jobs` - Create new transformation job
- [ ] 3.1.2. Create `GET /api/jobs` - List jobs with pagination and filters
- [ ] 3.1.3. Create `GET /api/jobs/:id` - Get job details
- [ ] 3.1.4. Create `GET /api/jobs/:id/status` - Get job status for polling
- [ ] 3.1.5. Create `GET /api/jobs/:id/result` - Get transformation result
- [ ] 3.1.6. Create `POST /api/jobs/:id/cancel` - Cancel running job
- [ ] 3.1.7. Add request validation (Joi or express-validator)
- [ ] 3.1.8. Add error handling middleware
- [ ] 3.1.9. Write API integration tests using supertest

### 3.2. FHIR Browser API
- [ ] 3.2.1. Create `GET /api/fhir/patients` - Search patients
- [ ] 3.2.2. Create `GET /api/fhir/patients/:id` - Get patient details
- [ ] 3.2.3. Create `GET /api/fhir/encounters` - Search encounters
- [ ] 3.2.4. Create `GET /api/fhir/resources/:type/:id` - Generic resource getter
- [ ] 3.2.5. Add pagination to search endpoints

### 3.3. Configuration API
- [ ] 3.3.1. Create `GET /api/config` - Get all configuration
- [ ] 3.3.2. Create `GET /api/config/:key` - Get specific config value
- [ ] 3.3.3. Create `PUT /api/config/:key` - Update configuration
- [ ] 3.3.4. Create `POST /api/config/test-fhir` - Test FHIR connection
- [ ] 3.3.5. Create `GET /api/config/validate` - Validate all required configs

### 3.4. Reference Tables API
- [ ] 3.4.1. Create `GET /api/reference-tables` - List available reference tables
- [ ] 3.4.2. Create `GET /api/reference-tables/:name` - Get table contents
- [ ] 3.4.3. Create `POST /api/reference-tables/:name/upload` - Upload new CSV
- [ ] 3.4.4. Add validation for uploaded CSV format
- [ ] 3.4.5. Create `GET /api/reference-tables/:name/search?q=` - Search table

### 3.5. API Documentation
- [ ] 3.5.1. Set up Swagger/OpenAPI documentation
- [ ] 3.5.2. Document all API endpoints with request/response schemas
- [ ] 3.5.3. Add examples to API docs
- [ ] 3.5.4. Serve Swagger UI at `/api/docs`

## Phase 4: Frontend Implementation (Week 4)

### 4.1. Shared Components and Layout
- [ ] 4.1.1. Create main layout component (header, sidebar, main content)
- [ ] 4.1.2. Create navigation menu with routes
- [ ] 4.1.3. Create loading spinner component
- [ ] 4.1.4. Create error boundary component
- [ ] 4.1.5. Create toast notification component for API feedback
- [ ] 4.1.6. Create data table component for listing jobs/resources
- [ ] 4.1.7. Set up React Query provider and default options

### 4.2. Dashboard/Home Page
- [ ] 4.2.1. Create dashboard component with key metrics (total jobs, success rate, recent jobs)
- [ ] 4.2.2. Display recent jobs in a table
- [ ] 4.2.3. Add quick action buttons ("New Transformation", "View All Jobs")
- [ ] 4.2.4. Show system status (FHIR connection, ONEISS status)

### 4.3. Job Management UI
- [ ] 4.3.1. Create "New Transformation" page with form
- [ ] 4.3.2. Add resource ID input (single mode)
- [ ] 4.3.3. Add date range picker (batch mode)
- [ ] 4.3.4. Add file upload for resource list (batch mode)
- [ ] 4.3.5. Add test mode toggle (dry run vs live submit)
- [ ] 4.3.6. Create "Jobs List" page with table (id, status, created, progress)
- [ ] 4.3.7. Add filters: status, date range, created by
- [ ] 4.3.8. Add pagination to jobs table
- [ ] 4.3.9. Create "Job Details" page showing full job information
- [ ] 4.3.10. Show real-time status updates with progress bar
- [ ] 4.3.11. Display transformation result (success) with XML download
- [ ] 4.3.12. Display error logs (failure) with stack trace
- [ ] 4.3.13. Add cancel button for running jobs
- [ ] 4.3.14. Add retry button for failed jobs

### 4.4. FHIR Browser UI
- [ ] 4.4.1. Create FHIR search page
- [ ] 4.4.2. Add search form (patient name, encounter date, resource type)
- [ ] 4.4.3. Display search results in a table
- [ ] 4.4.4. Add "Transform" button per resource
- [ ] 4.4.5. Add bulk select and "Transform Selected" action
- [ ] 4.4.6. Create resource detail view modal/page

### 4.5. Configuration UI
- [ ] 4.5.1. Create configuration page with form
- [ ] 4.5.2. Group config sections (FHIR, ONEISS, Reference Tables, General)
- [ ] 4.5.3. Add validation on config changes
- [ ] 4.5.4. Add "Test Connection" buttons for FHIR and ONEISS
- [ ] 4.5.5. Add save confirmation and error handling

### 4.6. Reference Tables UI
- [ ] 4.6.1. Create reference tables list page
- [ ] 4.6.2. Create table viewer with search/filter
- [ ] 4.6.3. Add CSV upload functionality with drag-and-drop
- [ ] 4.6.4. Show upload validation errors
- [ ] 4.6.5. Add table preview before confirming upload

## Phase 5: ETL/CLI Implementation (Week 5)

### 5.1. CLI Framework
- [ ] 5.1.1. Create CLI entry point (`src/cli/index.ts`)
- [ ] 5.1.2. Set up command-line argument parser (yargs or commander)
- [ ] 5.1.3. Implement `etl:single` command
- [ ] 5.1.4. Implement `etl:batch` command with date range mode
- [ ] 5.1.5. Implement `etl:batch` with file list mode
- [ ] 5.1.6. Implement `etl:status` command
- [ ] 5.1.7. Implement `etl:export` command
- [ ] 5.1.8. Add progress bars for long-running operations (cli-progress)
- [ ] 5.1.9. Add colored output for success/error (chalk)

### 5.2. Batch Processing Logic
- [ ] 5.2.1. Implement FHIR resource discovery by date range
- [ ] 5.2.2. Parse resource ID list from file
- [ ] 5.2.3. Split large batches into sub-jobs (configurable size, default 50)
- [ ] 5.2.4. Implement parallel processing for sub-jobs
- [ ] 5.2.5. Track overall batch progress
- [ ] 5.2.6. Handle partial failures (report which resources failed)
- [ ] 5.2.7. Add resume capability for interrupted batches

### 5.3. ETL Integration with Job Management
- [ ] 5.3.1. CLI directly uses job management service (same as API)
- [ ] 5.3.2. Consistent logging to console and job database
- [ ] 5.3.3. Support both foreground (wait) and background (fire-and-forget) modes
- [ ] 5.3.4. Add `--dry-run` flag to simulate without submission
- [ ] 5.3.5. Add `--verbose` flag for detailed logging

### 5.4. Example CLI Scripts
```bash
# Add to package.json scripts
- [ ] 5.4.1. "etl:single": "ts-node src/cli/index.ts single"
- [ ] 5.4.2. "etl:batch": "ts-node src/cli/index.ts batch"
- [ ] 5.4.3. "etl:status": "ts-node src/cli/index.ts status"
- [ ] 5.4.4. "etl:export": "ts-node src/cli/index.ts export"
```

### 5.5. Automation Setup
- [ ] 5.5.1. Create example cron job configuration file
- [ ] 5.5.2. Create systemd service file for background processing
- [ ] 5.5.3. Document automation setup in README

## Phase 6: Testing & Documentation (Week 6)

### 6.1. Unit Tests
- [ ] 6.1.1. Target 80%+ coverage for core services
- [ ] 6.1.2. Test all mappers with fixtures
- [ ] 6.1.3. Test reference table lookups
- [ ] 6.1.4. Test XML generation
- [ ] 6.1.5. Test job management lifecycle

### 6.2. Integration Tests
- [ ] 6.2.1. Test end-to-end transformation flow (mock FHIR → mock ONEISS)
- [ ] 6.2.2. Test API endpoints with database
- [ ] 6.2.3. Test job queue processing
- [ ] 6.2.4. Test CLI commands

### 6.3. E2E Tests
- [ ] 6.3.1. Set up Playwright or Cypress (optional, Phase 2)
- [ ] 6.3.2. Create E2E test for transformation workflow
- [ ] 6.3.3. Create E2E test for job monitoring

### 6.4. Documentation
- [ ] 6.4.1. Create comprehensive README with setup instructions
- [ ] 6.4.2. Document API endpoints (use OpenAPI spec)
- [ ] 6.4.3. Document CLI commands with examples
- [ ] 6.4.4. Create deployment guide (Docker, production)
- [ ] 6.4.5. Document configuration options
- [ ] 6.4.6. Add inline code documentation (JSDoc/TSDoc)
- [ ] 6.4.7. Create troubleshooting guide for common errors

### 6.5. FHIR Fixtures
- [ ] 6.5.1. Create sample FHIR Patient resource
- [ ] 6.5.2. Create sample FHIR Encounter with injury extension
- [ ] 6.5.3. Create sample FHIR Condition with ICD-10 codes
- [ ] 6.5.4. Create sample FHIR Observations for various injury types
- [ ] 6.5.5. Create sample FHIR Bundle with complete case
- [ ] 6.5.6. Document how to use fixtures in tests

## Phase 7: Deployment & Validation (Week 7)

### 7.1. Docker Setup
- [ ] 7.1.1. Create Dockerfile for backend
- [ ] 7.1.2. Create Dockerfile for frontend
- [ ] 7.1.3. Create docker-compose.yml for full stack (dev mode)
- [ ] 7.1.4. Create docker-compose.prod.yml for production
- [ ] 7.1.5. Add health checks to containers
- [ ] 7.1.6. Optimize Docker images (multi-stage builds)

### 7.2. Production Hardening
- [ ] 7.2.1. Configure reverse proxy (Nginx) with SSL
- [ ] 7.2.2. Set up process manager (PM2) for Node.js
- [ ] 7.2.3. Configure firewall rules
- [ ] 7.2.4. Set up log rotation
- [ ] 7.2.5. Configure backup strategy for job database
- [ ] 7.2.6. Add monitoring (health checks, uptime monitoring)

### 7.3. Manual Testing
- [ ] 7.3.1. Test full transformation workflow with real FHIR data (if available)
- [ ] 7.3.2. Test CLI batch processing
- [ ] 7.3.3. Test job cancellation
- [ ] 7.3.4. Test configuration changes
- [ ] 7.3.5. Test reference table uploads
- [ ] 7.3.6. Verify XML output format matches ONEISS requirements
- [ ] 7.3.7. Test Cloudflare handling (if applicable)

### 7.4. Performance Testing
- [ ] 7.4.1. Load test API endpoints (k6 or Artillery)
- [ ] 7.4.2. Profile job processing performance
- [ ] 7.4.3. Measure memory usage with cached reference tables
- [ ] 7.4.4. Optimize any bottlenecks

### 7.5. DevOps Setup
- [ ] 7.5.1. Create CI/CD pipeline (GitHub Actions or similar)
- [ ] 7.5.2. Automated tests on PR
- [ ] 7.5.3. Automated build and Docker image push
- [ ] 7.5.4. Create staging environment

## Phase 8: Cleanup & Polish (Week 8)

### 8.1. Code Quality
- [ ] 8.1.1. Run linter and fix all warnings
- [ ] 8.1.2. Fix any TODO/FIXME comments
- [ ] 8.1.3. Review and optimize imports
- [ ] 8.1.4. Ensure consistent code formatting

### 8.2. Error Handling
- [ ] 8.2.1. Review error messages for clarity
- [ ] 8.2.2. Add error boundaries in React components
- [ ] 8.2.3. Implement graceful degradation

### 8.3. User Experience
- [ ] 8.3.1. Add loading states to all async operations
- [ ] 8.3.2. Add empty states for tables with no data
- [ ] 8.3.3. Improve mobile responsiveness
- [ ] 8.3.4. Add tooltips/help text for complex fields

### 8.4. Final Review
- [ ] 8.4.1. Code review with team
- [ ] 8.4.2. Security review
- [ ] 8.4.3. Documentation review
- [ ] 8.4.4. Create demo video or screenshot walkthrough
- [ ] 8.4.5. Prepare handoff to ops/QA team