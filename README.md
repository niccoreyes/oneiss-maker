# FHIR to ONEISS Infrastructure

This project provides infrastructure for converting FHIR resources to ONEISS XML format, enabling healthcare facilities to submit injury surveillance data in the required format.

## Overview

The system implements a dual-mode architecture supporting both interactive web-based transformations and programmatic ETL/batch processing. This allows users to trigger transformations manually via a web UI or schedule/automate them via CLI scripts.

## Prerequisites

- Node.js 18+ LTS
- npm or yarn
- Redis (for job queue in production)
- PostgreSQL or SQLite (for job storage)

## Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd fhir-to-oneiss-infrastructure
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example` and update the values:
```bash
cp .env.example .env
```

4. Build the project:
```bash
npm run build
```

## Development

1. Run the application in development mode:
```bash
npm run dev
```

2. The server will start on `http://localhost:3000` (or the port specified in your `.env`)

## API Endpoints

- Health Check: `GET /health`
- API Root: `GET /api/v1`
- Jobs API: `POST /api/v1/jobs`, `GET /api/v1/jobs`, etc.
- FHIR API: `GET /api/v1/fhir/patients`, etc.
- Config API: `GET /api/v1/config`, `POST /api/v1/config/test-fhir`, etc.
- Reference Tables API: `GET /api/v1/reference-tables`, etc.

## CLI Commands

### Transform Single Resource
```bash
npm run etl:single -- --resource-id Patient/123
```

### Transform Batch by Date Range
```bash
npm run etl:batch -- --start-date 2025-01-01 --end-date 2025-01-31
```

### Transform Batch from File
```bash
npm run etl:batch -- --resource-list /path/to/resource-ids.txt
```

### Check Job Status
```bash
npm run etl:status -- --job-id <uuid>
```

### Export Job Results
```bash
npm run etl:export -- --job-id <uuid> --output /path/to/results.json
```

## Configuration

The application uses environment variables for configuration. See `.env.example` for all available options:

- `FHIR_BASE_URL`: URL of the FHIR server
- `ONEISS_WSDL_URL`: URL of the ONEISS WSDL
- `ONEISS_ENDPOINT_URL`: URL of the ONEISS endpoint
- `ONEISS_TEST_MODE`: Whether to run in test mode (doesn't submit to ONEISS)
- `PORT`: Port to run the server on
- `NODE_ENV`: Environment (development, production, etc.)

## Architecture

The system has several core components:

- **FHIR Client**: Connects to FHIR server to retrieve resources
- **Reference Tables**: CSV-based lookup service (cached in memory)
- **Mapping Engine**: Converts FHIR resources to ONEISS format
- **XML Generator**: Creates SOAP envelope with 148 ONEISS fields
- **SOAP Client**: Submits data to ONEISS API
- **Job Management**: Tracks transformation jobs and history
- **Configuration Management**: Environment-based configuration

## Reference Tables

The system requires various reference tables for converting text values to codes required by ONEISS. These should be in CSV format and placed in the directory specified by `REFERENCE_TABLES_PATH` environment variable.

Required reference tables include:
- Region codes
- Province codes
- City codes
- Gender codes
- Injury type codes
- Other standardized codes

## Tests

Run the tests using:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Docker

To run with Docker:

```bash
# Build the image
docker build -t fhir-to-oneiss .

# Run the container
docker run -p 3000:3000 fhir-to-oneiss
```

For development with Docker Compose:
```bash
docker-compose up
```

## Deployment

For production deployment, consider:
- Using a process manager like PM2
- Setting up a reverse proxy (Nginx)
- Configuring proper logging
- Setting up health checks
- Using Redis for job queue in production
- Using PostgreSQL instead of SQLite for job storage