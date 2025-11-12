# Proposal: FHIR to OneISS Infrastructure

## Summary

Create a dual-mode application supporting both interactive web-based transformations and programmatic ETL/batch processing. The system bridges modern FHIR-based health information systems with the Department of Health's ONEISS SOAP API, enabling healthcare facilities to submit injury surveillance data in the required XML format.

## Why

The ONEISS API requires 148+ fields of XML data for injury surveillance, while modern healthcare systems increasingly use FHIR R4. Currently, there is no automated way to convert PH-RoadSafetyIG-compliant FHIR resources into the XML format required by ONEISS's `pushInjuryData()` method.

Additionally, users need both:
- **Interactive mode:** UI for manual transformations, monitoring, and troubleshooting
- **ETL mode:** Programmatic batch processing for automated workflows

This proposal establishes the core infrastructure to support both use cases with shared services and consistent job management.

## What Changes

**NEW Capabilities (8 total):**

1. **fhir-integration** - FHIR R4 client for HAPI FHIR server
2. **reference-tables** - CSV-based reference table loader with in-memory caching
3. **fhir-to-oneiss-mapping** - Data transformation engine (Patient, Encounter, Condition, Observation, Location)
4. **xml-generation** - ONEISS SOAP payload generator (148 fields)
5. **soap-client** - ONEISS API submission with Cloudflare handling
6. **job-management** - Async job tracking with queue, status monitoring, and history
7. **configuration-management** - Environment-based configuration for all endpoints and settings
8. **web-ui** - React/Vite interface for interactive transformations

**NEW Dependencies:**
- Runtime: `fhir/r4`, `strong-soap` or `soap`, `xml2js`, `csv-parser`, `bullmq` or `bee-queue`, `sqlite3` or `pg`
- Dev: `typescript`, `vite`, `react`, `react-router`, `@types/fhir`

**NEW CLI Scripts:**
- `etl:single` - Transform single FHIR resource
- `etl:batch` - Transform batch by date range or resource list
- `etl:status` - Check job status
- `etl:export` - Export job results

## Impact

- **Affected capabilities:** 8 new capabilities added to specs/
- **Code impact:** ~3,500-5,000 LOC across frontend, API, and core services
- **Breaking changes:** None (initial implementation)
- **Security:** PHI in memory only, redacted logs, secure configuration storage
- **Performance:** Reference tables cached (O(1) lookups), async job queue for concurrency
- **Deployment:** Single Docker container or separate frontend/backend containers

## In Scope

✅ React-based web UI with Vite for interactive transformations
✅ Node.js/Express API for job management and core services
✅ ETL/batch processing CLI scripts for automation
✅ Async job queue with status tracking and history
✅ Configuration management (environment-based)
✅ Reference table CSV upload and management
✅ FHIR resource browser and selection
✅ Real-time job monitoring with polling
✅ Result export and error log viewing
✅ Support for both test mode (dry run) and live mode (submit to ONEISS)

## Out of Scope

❌ User authentication and authorization (Phase 2)
❌ Cron-based scheduled transformations (Phase 2)
❌ Webhook notifications for job completion (Phase 2)
❌ Advanced monitoring dashboards (Phase 2)
❌ Real-time bidirectional updates (use polling instead of WebSockets)
❌ Direct database schema changes (use job results export)
❌ Multiple facility support in single instance (single facility only)

## Deployment Modes

**Mode 1: Single Container (Development/Small Deployments)**
- Frontend, backend, database, Redis all in one Docker container
- SQLite for job storage (zero-config)
- Embedded Redis or file-based queue

**Mode 2: Separate Services (Production)**
- Frontend: Static files served by Nginx or CDN
- Backend: Node.js/Express API
- Database: PostgreSQL
- Redis: Dedicated instance for job queue
- Reference tables: Mounted volume

## Future Extensibility

The architecture is designed to support:
- Adding JWT/OAuth2 authentication without breaking existing API
- Webhook notifications by adding webhook config and emitter
- Scheduled jobs by integrating node-cron or similar
- Metrics by adding Prometheus instrumentation
- Multiple facilities by adding facility_id to jobs/config