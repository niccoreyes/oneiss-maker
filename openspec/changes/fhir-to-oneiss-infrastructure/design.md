# Design: FHIR to OneISS Infrastructure

## 1. System Overview

The system implements a dual-mode architecture supporting both interactive web-based transformations and programmatic ETL/batch processing. This allows users to trigger transformations manually via a web UI or schedule/automate them via CLI scripts.

## 2. Architecture Components

### 2.1 Web Application Layer
**Purpose:** Interactive web interface for managing transformations

*   **Frontend:** React SPA with Vite build tool
*   **Backend API:** Node.js/Express REST API
*   **Features:**
    - Trigger single or batch transformations
    - Monitor job status in real-time
    - View transformation history and logs
    - Manage configuration and reference tables
    - Browse FHIR resources

### 2.2 ETL/Batch Processing Layer
**Purpose:** Programmatic ETL for automated batch processing

*   **CLI Scripts:** Standalone scripts for batch operations
*   **Features:**
    - Process multiple resources from date ranges or lists
    - Scheduled execution via cron/systemd
    - Headless operation without UI
    - Export/import capabilities

### 2.3 Core Services Layer
**Purpose:** Shared services used by both web and ETL modes

*   **FHIR Client:** Connects to HAPI FHIR server
*   **Reference Tables:** CSV-based lookup service (cached)
*   **Mapping Engine:** FHIR → ONEISS transformation logic
*   **XML Generator:** ONEISS SOAP payload builder
*   **SOAP Client:** ONEISS API submission
*   **Job Manager:** Tracks transformation jobs (works with both modes)

## 3. Data Flow

### 3.1 Interactive Mode (Web UI)
1. User navigates to web application
2. User searches for FHIR resources or enters resource IDs
3. User clicks "Start Transformation"
4. Frontend calls `POST /api/jobs` with parameters
5. Backend creates job, returns job ID (202 Accepted)
6. Job is queued for async processing
7. Frontend polls `GET /api/jobs/:id/status` for updates
8. User views results on job details page

### 3.2 ETL/Batch Mode (CLI)
1. CLI script is executed with parameters (date range, resource list, etc.)
2. Script calls job management service directly
3. Job is created and processed asynchronously
4. Progress is logged to console and stored for later review
5. Results can be exported or sent to monitoring systems

### 3.3 Transformation Pipeline (Both Modes)
1. **Extract:** FHIR client retrieves resources from HAPI FHIR server
2. **Transform:** Mapping engine converts to ONEISS format using reference tables
3. **Validate:** Check required fields and data integrity
4. **Generate XML:** Build SOAP envelope with 148 ONEISS fields
5. **Submit:** SOAP client sends to ONEISS API (or skip in test mode)
6. **Store Results:** Save transformation output and logs to job history

## 4. Technology Stack

### Frontend (Web UI)
- **Framework:** React 18 with functional components and hooks
- **Build Tool:** Vite for fast development and optimized builds
- **Routing:** React Router v6
- **State Management:** React Query for server state, Context API for client state
- **UI Components:** shadcn/ui or Material-UI for consistent design
- **HTTP Client:** Axios with interceptors
- **Real-time Updates:** SWR or React Query polling

### Backend (API & Core Services)
- **Runtime:** Node.js 18+ LTS
- **Framework:** Express.js with TypeScript
- **Database:** SQLite (built-in, zero-config) or PostgreSQL (production)
- **Job Queue:** BullMQ with Redis (or BeeQueue for simpler setup)
- **API Documentation:** Swagger/OpenAPI
- **SOAP Client:** strong-soap or soap
- **CSV Parser:** csv-parser or PapaParse
- **XML Builder:** xml2js or fast-xml-parser
- **FHIR SDK:** fhir/r4 or custom HAPI client

### CLI/ETL Scripts
- **Language:** TypeScript
- **Execution:** ts-node for development, compiled JS for production
- **Scheduling:** cron or systemd timers
- **Configuration:** dotenv for environment variables
- **Logging:** Winston or Pino with structured JSON logs

## 5. Data Storage

### Job Database Schema
```sql
jobs:
- id: UUID (primary key)
- type: ENUM ('single', 'batch')
- status: ENUM ('created', 'running', 'completed', 'failed', 'cancelled')
- fhir_resource_ids: JSON array
- params: JSON (transformation parameters)
- result: TEXT (ONEISS XML or error details)
- error_log: TEXT (stack traces, non-PHI data)
- progress_current: INTEGER
- progress_total: INTEGER
- created_at: TIMESTAMP
- started_at: TIMESTAMP
- completed_at: TIMESTAMP
- created_by: STRING (user ID or 'cli')
```

### Configuration Storage
- **File:** .env for secrets and environment-specific settings
- **Database:** config table for runtime-configurable values
- **Reference Tables:** CSV files in /reference-tables directory

## 6. Key Design Decisions

### 6.1 Shared Job Management
Both web UI and CLI use the same job management service, allowing consistent tracking and history across all transformation modes.

**Benefits:**
- Unified view of all transformations
- Consistent error handling and logging
- Can trigger via UI and monitor via CLI (or vice versa)

### 6.2 Async Processing
All transformations run asynchronously via job queue to prevent blocking the API and enable horizontal scaling.

**Benefits:**
- API remains responsive
- Can process multiple jobs concurrently
- Supports retries and fault tolerance

### 6.3 Pluggable Architecture
Core transformation services (FHIR client, mapping, XML generation, SOAP client) are designed as separate modules that can be used independently.

**Benefits:**
- Web UI and CLI can use same core logic
- Easier testing (unit test each module)
- Can add new interfaces (e.g., webhook API) without changing core

### 6.4 Configuration-Driven
Reference tables, FHIR endpoints, and ONEISS settings are configurable without code changes.

**Benefits:**
- Switch between test and production ONEISS by changing config
- Update reference tables via UI without deployment
- Facility-specific configurations

## 7. Security Considerations

### PHI Protection
- All PHI (patient names, IDs, etc.) is processed in memory only
- Logs and job history must redact PHI
- API endpoints should require authentication (Phase 2)
- Secure configuration storage for sensitive values

### Input Validation
- Validate all FHIR resource IDs and search parameters
- Sanitize user inputs in UI
- Validate CSV reference table formats on upload

### API Security
- Rate limiting on API endpoints
- CORS configuration for web UI
- Request size limits to prevent DoS

## 8. Performance Considerations

### Reference Table Caching
- Load all CSV reference tables at startup into memory (O(1) lookups)
- Estimated memory: ~50MB for all tables
- Watch for file changes in development mode (optional)

### Connection Pooling
- Reuse FHIR client connections
- Reuse SOAP client connections
- Cache WSDL parsing results

### Horizontal Scaling
- Stateless API design (all state in DB/Redis)
- Can deploy multiple workers for job processing
- Load balance API instances

## 9. ETL/Batch Mode Details

### CLI Commands
```bash
# Transform single resource
npm run etl:single -- --resource-id Patient/123

# Transform batch by date range
npm run etl:batch -- --start-date 2025-01-01 --end-date 2025-01-31

# Transform batch from file
npm run etl:batch -- --resource-list /path/to/resource-ids.txt

# View job status
npm run etl:status -- --job-id <uuid>

# Export job results
npm run etl:export -- --job-id <uuid> --output /path/to/results.json
```

### Batch Processing Strategy
- Process resources in configurable batch sizes (default: 50)
- Parallel processing of sub-jobs for speed
- Pause/resume capability for long-running batches
- Progress tracking via job status API

## 10. Future Enhancements (Not in Initial Scope)

- **Authentication/Authorization:** JWT or OAuth2 for UI and API
- **Webhook Support:** Notify external systems on job completion
- **Advanced Scheduling:** Cron-like scheduling for recurring transformations
- **Metrics/Monitoring:** Prometheus metrics, Grafana dashboards
- **Database Migration:** Use actual migration tool (e.g., Sequelize migrations)