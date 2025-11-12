# FHIR-to-OneISS Infrastructure - Refinement Summary

## Overview

The proposal has been refined from a simple web UI + backend to a **comprehensive dual-mode architecture** that supports both interactive web-based transformations and programmatic ETL/batch processing.

## Architecture Evolution

### Before (Simple)
- React + Vite frontend
- Node.js/Express backend
- Basic `/api/transform` and `/api/transform/status` endpoints
- Limited job management
- No ETL support

### After (Dual-Mode)
```
┌─────────────────┐
│   Web UI (SPA)  │ ← Interactive transformations, monitoring, config
│  React + Vite   │
└────────┬────────┘
         │ API Calls
┌────────▼────────┐
│  Backend API    │ ← REST endpoints for all features
│ Node.js/Express │ ← Job queue, config, reference tables, FHIR browser
└────────┬────────┘
         │ Shared Core Services
┌────────▼────────┐         ┌──────────────┐
│ Transformation  │────────▶│ Job Manager  │
│  Engine         │         │  (BullMQ)    │
└────────┬────────┘         └──────────────┘
         │
┌────────▼────────┐
│ FHIR Client     │
│ Reference Tables│
│ XML Generator   │
│ SOAP Client     │
└─────────────────┘
         ▲
         │ CLI/ETL Scripts
┌────────┴────────┐
│  Batch Scripts  │ ← ETL mode: cron, systemd, headless operation
│   (ts-node)     │ ← Transform single, batch by date/file, export
└─────────────────┘
```

## New Capabilities Added

### 1. Job Management (NEW)
- **Before:** Simple status tracking
- **After:** Full job lifecycle management
  - Create, list, filter by status/date
  - Real-time progress tracking
  - Cancel running jobs
  - Retry failed jobs
  - Batch job orchestration
  - Result storage and export

**Specs:** 5 requirements, 9 scenarios

### 2. Configuration Management (NEW)
- **Before:** Hardcoded or minimal config
- **After:** Comprehensive config system
  - Environment-based configuration
  - FHIR endpoint, ONEISS settings, reference table paths
  - Facility codes and IDs
  - Test mode toggle (dry run vs live)
  - Sensitive value encryption/redaction
  - Validation on startup

**Specs:** 4 requirements, 7 scenarios

### 3. Web UI (NEW)
- **Before:** Basic button + status display
- **After:** Full-featured management interface
  - Dashboard with metrics
  - Job management with real-time updates
  - FHIR resource browser and search
  - Configuration management UI
  - Reference table upload
  - Job details with XML download
  - Error log viewing (PHI-redacted)
  - Bulk operations

**Specs:** 6 requirements, 15 scenarios

## Enhanced Existing Capabilities

### 4. FHIR Integration
**Added spec deltas:**
- R4 compatibility requirements
- Resource bundle processing
- HAPI FHIR server support (cdr.fhirlab.net)

**Impact:** Better FHIR compliance, support for bundles, tested integration

### 5. Reference Tables
**Added spec deltas:**
- Geographic code loading (region, province, city)
- Standard code tables (patient type, sex, intent)
- External cause tables (burn, vehicle, place)

**Impact:** All 17+ tables specified, clear CSV format expectations

### 6. FHIR-to-OneISS Mapping
**Added spec deltas:**
- **Required field mapping** - ensure 11 required fields always present
- **Name splitting logic** - handle PH naming conventions
- **Geographic code resolution** - text-to-numeric code conversion
- **ICD-10 code splitting** - nature vs external cause separation
- **Y/N flag mapping** - convert observations to ONEISS flags

**Impact:** More robust mapping with validation and edge case handling

### 7. XML Generation
**Added spec deltas:**
- SOAP envelope template requirements
- Field serialization (all 148 fields)
- Parameter validation before generation
- Date/time format validation

**Impact:** Ensures valid XML before submission

### 8. SOAP Client
**Added spec deltas:**
- WSDL-based initialization
- Response code handling (100=up, 101=maintenance, 104=success)
- Connection error handling with retry policy

**Impact:** Robust API integration with proper error handling

## Key Architectural Improvements

### 1. Dual-Mode Support
**Challenge:** Need both interactive UI and automated ETL
**Solution:** Shared job management service
- Web UI creates jobs via API
- CLI scripts create jobs directly
- Both use same processing pipeline
- Unified job history and monitoring

### 2. Async Processing
**Challenge:** Transformations can be slow (network calls, mapping)
**Solution:** Job queue architecture
- API returns immediately with job ID
- Jobs processed asynchronously
- Frontend polls for status updates
- Supports batch processing

**Queue Options:**
- BullMQ with Redis (production)
- BeeQueue (simpler, fewer deps)
- SQLite-based queue (zero-config, for simple deployments)

### 3. Pluggable Core Services
**Challenge:** Both UI and CLI need same transformation logic
**Solution:** Modular architecture
```
Core services are pure functions/services:
- fhir-client (no Express deps)
- reference-tables (standalone)
- mapping (pure functions)
- xml-generator (templates)
- soap-client (standalone)
- job-management (works with any queue)
- transform-orchestrator (ties them together)

API layer (Express) calls core services
CLI scripts call core services directly
```

**Benefits:**
- Easier testing (unit test core services)
- Can add new interfaces (webhooks, GraphQL) without changing core
- Core logic can be extracted to library later

### 4. Configuration-Driven
**Challenge:** Different environments (dev, staging, prod) and deployments
**Solution:** Environment-based configuration
- FHIR endpoint configuration
- ONEISS endpoint (test vs production)
- Facility codes
- Batch sizes
- Queue settings
- Logging levels

**Storage:**
- `.env` file for secrets
- `config` table in DB for runtime-configurable values
- UI for updating config (no restart needed)

## Task Breakdown

**Total: 8 phases, 150+ granular tasks**

| Phase | Duration | Focus | Key Deliverables |
|-------|----------|-------|------------------|
| Phase 1 | Week 1 | Setup | TypeScript project, Vite, Express, DB, Redis |
| Phase 2 | Week 2 | Core Services | FHIR client, mappers, XML gen, SOAP client, job mgmt |
| Phase 3 | Week 3 | Backend API | Jobs API, FHIR browser API, config API, docs |
| Phase 4 | Week 4 | Frontend | Dashboard, job UI, FHIR browser, config UI, ref tables UI |
| Phase 5 | Week 5 | ETL/CLI | CLI commands, batch processing, automation setup |
| Phase 6 | Week 6 | Testing | Unit, integration, E2E, documentation, fixtures |
| Phase 7 | Week 7 | Deployment | Docker, production hardening, performance testing |
| Phase 8 | Week 8 | Polish | Code quality, UX improvements, final review |

## Files Created

### OpenSpec Structure
```
openspec/
├── specs/ (BASE TRUTH - 8 capabilities)
│   ├── fhir-integration/
│   ├── reference-tables/
│   ├── fhir-to-oneiss-mapping/
│   ├── xml-generation/
│   ├── soap-client/
│   ├── job-management/ ← NEW
│   ├── configuration-management/ ← NEW
│   └── web-ui/ ← NEW
└── changes/
    └── fhir-to-oneiss-infrastructure/
        ├── proposal.md (refined)
        ├── design.md (dual-mode architecture)
        ├── tasks.md (8 phases, 150+ tasks)
        └── specs/ (SPEC DELTAS - 8 capabilities)
            ├── fhir-integration/
            ├── reference-tables/
            ├── fhir-to-oneiss-mapping/
            ├── xml-generation/
            ├── soap-client/
            ├── job-management/ ← NEW
            ├── configuration-management/ ← NEW
            └── web-ui/ ← NEW
```

**Total files created:** 24 spec files + 3 proposal files = 27 files

## Key Features by Mode

### Web UI Mode (Interactive)
- Dashboard with metrics and recent jobs
- Visual job creation with form validation
- Real-time job monitoring with progress bars
- FHIR resource browser and search
- Configuration management interface
- Reference table upload and preview
- Job history with filtering and pagination
- Error log viewing (PHI-redacted)
- XML result download

### ETL Mode (Programmatic)
- Transform single resource: `npm run etl:single -- --resource-id Patient/123`
- Transform by date range: `npm run etl:batch -- --start 2025-01-01 --end 2025-01-31`
- Transform from file: `npm run etl:batch -- --resource-list resources.txt`
- Check job status: `npm run etl:status -- --job-id <uuid>`
- Export results: `npm run etl:export -- --job-id <uuid> --output results.json`
- Flexible batch sizes (default: 50 resources)
- Parallel processing for speed
- Resume capability for interrupted batches
- Cron/systemd integration
- Structured JSON logging

## Shared Features (Both Modes)
- Same job tracking and history
- Same transformation engine
- Same validation rules
- Same reference tables
- Same configuration system
- Same ONEISS API integration

## Benefits of Refined Architecture

### For Developers
1. **Clear separation:** Frontend, API, Core, CLI are separate layers
2. **Easier testing:** Can unit test core services independently
3. **Type safety:** Full TypeScript with strict mode
4. **Documentation:** OpenAPI specs, inline docs, comprehensive README
5. **Consistent patterns:** Shared error handling, validation, logging

### For Operations
1. **Flexible deployment:** Single container or microservices
2. **Monitoring:** Job status, progress tracking, error logs
3. **Configuration:** Environment-based, runtime-updatable
4. **Backup:** Job database can be backed up/replicated
5. **Scaling:** Stateless API, can add workers for job queue

### For End Users
1. **Interactive mode:** GUI for exploration, testing, troubleshooting
2. **Automated mode:** CLI for scheduled batch processing
3. **Visibility:** See all transformations in unified history
4. **Error handling:** Clear error messages and logs
5. **Export:** Can export results for further analysis

## Open Questions Addressed

| Question | Answer | Implementation |
|----------|--------|----------------|
| How to support web UI and ETL? | Shared job management service | Both create jobs, both can monitor |
| How to track transformations? | Async job queue | DB + queue for persistence and processing |
| Date/time format? | YYYY-MM-DD and HH:MM:SS | Validation in XML generator |
| ICD-10 splitting? | V/W/X/Y prefix detection | Mapper logic implementation |
| Geographic codes? | Text-to-code lookup via CSV | Reference table service |
| Configuration? | Environment + DB + UI | .env for secrets, DB for runtime config |
| Deployment options? | Docker + docker-compose | Single container or separate services |

## Next Steps

1. **Review:** Read all refined documents in `changes/fhir-to-oneiss-infrastructure/`
2. **Approve:** Get stakeholder approval on scope and architecture
3. **Setup:** Initialize repository with tooling (Phase 1 tasks)
4. **Iterate:** Build core services first (Phase 2), then API (Phase 3), then UI (Phase 4)
5. **Validate:** Manual testing in Week 7 with real FHIR data
6. **Deploy:** Docker containers to staging/production

## Success Criteria

✅ Functional transformation from FHIR → ONEISS XML
✅ Web UI with job management and monitoring
✅ CLI tools for ETL/batch processing
✅ 80%+ test coverage
✅ Complete documentation
✅ Production-ready Docker deployment
✅ Both test mode and live mode working

## Estimated Timeline

**8 weeks** (assuming 1 developer full-time)
- Weeks 1-2: Core services
- Weeks 3-4: API + Frontend
- Week 5: ETL/CLI
- Week 6: Testing + Documentation
- Week 7: Deployment + Validation
- Week 8: Polish + Review

**Can be parallelized with 2-3 developers:**
- 1 developer: Frontend (Weeks 3-4)
- 1 developer: Backend API + Core (Weeks 1-3)
- 1 developer: ETL/CLI + Testing (Weeks 2-6)
