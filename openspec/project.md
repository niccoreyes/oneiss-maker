# Project Context

## Purpose
The **ONEISS-FHIR Integration Project** enables healthcare facilities to convert FHIR-compliant injury data from the PH-RoadSafetyIG (Philippines Road Safety Implementation Guide) into the XML format required by the ONEISS (Online National Electronic Injury Surveillance System) SOAP API. This bridges modern FHIR-based health information systems with the Department of Health's injury surveillance platform.

**Key Goals:**
- Convert FHIR R4 resources (Patient, Condition, Encounter, Observation, etc.) into ONEISS XML format
- Submit injury data via SOAP API using `pushInjuryData()` method
- Support reference table mappings for standardized data codes
- Enable batch processing of injury records
- Maintain data integrity and validation across systems

## Tech Stack
- **Language**: TypeScript/Node.js
- **FHIR Library**: fhir/r4 and HAPI FHIR client
- **SOAP Client**: soap or strong-soap
- **XML Processing**: xml2js, fast-xml-parser
- **Data Mapping**: Custom transformation layer
- **Testing**: Jest with FHIR fixture validation
- **Reference Tables**: CSV-based lookup with in-memory caching
- **Configuration**: Environment-based config management

## Project Conventions

### Code Style
- **TypeScript strict mode** enabled
- **ESLint** with TypeScript configuration
- **Prettier** for code formatting
- **PascalCase** for classes and interfaces
- **camelCase** for functions, variables, and methods
- **UPPER_SNAKE_CASE** for constants
- **Descriptive names** with domain context (e.g., `mapFhirPatientToOneiss`, `OneissXmlGenerator`)

### Architecture Patterns
- **Adapter Pattern**: Convert FHIR resources to ONEISS XML format
- **Strategy Pattern**: Different mapping strategies for resource types
- **Factory Pattern**: Generate ONEISS XML segments from FHIR data
- **Repository Pattern**: Abstract reference table lookups
- **Builder Pattern**: Construct complex ONEISS parameters incrementally

### Testing Strategy
- **Unit Tests**: Individual mapper functions and transformations
- **Integration Tests**: End-to-end FHIR-to-ONEISS conversion
- **Mock SOAP Client**: Test without hitting ONEISS API
- **Snapshot Testing**: Verify XML output structure
- **FHIR Fixture Validation**: Test with realistic PH-RoadSafetyIG examples

### Git Workflow
- **Branch**: `master` (main development branch)
- **Feature Branches**: `feature/fhir-mapping-[resource-type]` or `feature/soap-client`
- **Commits**: Conventional commits (feat, fix, docs, test, refactor)
- **Pull Requests**: Required for all changes to master

## Domain Context

### ONEISS API Structure
- **Endpoint**: `https://uhmistrn.doh.gov.ph/oneiss/webservice/` (sandbox/test)
- **Protocol**: SOAP 1.1/1.2
- **Method**: `pushInjuryData()` only
- **Format**: XML payload with 148+ fields
- **Authentication**: None required for test environment
- **Key Parameters**: Facility info, patient demographics, injury details, ICD codes

### FHIR Resource Mapping
**Primary Resources:**
- **Patient**: Demographics, identifiers, addresses
- **Encounter**: Visit information, date/time, status
- **Condition**: Diagnosis, ICD-10 codes, clinical status
- **Observation**: Injury intent, risk factors, safety devices
- **Location**: Place of injury occurrence
- **Practitioner**: Referring/attending physicians

**Mapping Complexity:**
- ONEISS requires many specific code values (region codes, province codes, city codes)
- These must be derived from FHIR resources using reference tables (CSV-based)
- Boolean flags (Y/N) for injury types, external causes, risk factors
- ICD-10 codes split into nature of injury vs external cause

### Reference Tables
The system requires CSV-based reference tables for:
- Regions (`ref_region` → `regcode`)
- Provinces (`ref_prov` → `provcode`)
- Cities/Municipalities (`ref_citymun` → `citycode`)
- Patient types (`ref_ptype` → `ptype_code`)
- Sex codes (`ref_sex` → `sex_code`)
- Injury intent (`ref_inj_intent` → `inj_intent_code`)
- External causes (burn, drowning, firecracker, etc.)
- Vehicle types and accident types
- Disposition and outcome codes
- Mode of transport
- Place of occurrence
- Activity at time of incident
- Risk factors and safety devices (Y/N flags)

**Strategy**: Load CSVs into in-memory cache at startup, provide lookup functions.

## Important Constraints

### Data Completeness
- **11 required fields** in ONEISS (Patient Facility No, Status, Registry Numbers, Hospital IDs, etc.)
- FHIR resources must contain sufficient data or mapping will fail
- Missing data requires manual intervention or default values

### Code Mapping
- Geographic codes (region, province, city) are numeric integers in ONEISS
- Must derive these from FHIR Address text or extensions
- ICD-10 codes must be split: nature of injury vs external cause
- Y/N flags require presence/absence detection from FHIR observations

### API Limitations
- ONEISS test server protected by Cloudflare (may require special handling)
- No API key but IP-based blocking possible
- Only XML response format available
- Limited error information (response codes only)

### Performance
- Reference table lookups must be cached (avoid file I/O per request)
- Batch processing should group multiple FHIR resources
- SOAP client should reuse connections

### No Real-Time Validation
- ONEISS sandbox does not show submitted data
- Validation only via response codes (100=up, 101=maintenance, 104=success)
- Requires manual verification or test data retrieval

## External Dependencies

### ONEISS SOAP API
- **Base URL**: `https://uhmistrn.doh.gov.ph/oneiss/webservice/`
- **WSDL**: `https://uhmistrn.doh.gov.ph/oneiss/webservice/index.php?wsdl`
- **Method**: `pushInjuryData($param)`
- **Note**: Cloudflare-protected, may require special HTTP headers

### FHIR Server
- **Base URL**: `https://cdr.fhirlab.net/fhir`
- **Version**: FHIR R4 (4.0.1)
- **Format**: JSON and XML supported
- **Implementation**: HAPI FHIR Server 8.2.0
- **No authentication** required
- **Resources**: Patient, Encounter, Condition, Observation, Location, Organization, Practitioner

### Reference Data
- **CSV Files**: Will be provided for all reference tables
- **Format**: Comma-separated with headers
- **Loading**: At application startup, cached in memory
- **Updates**: Manual CSV replacement, service restart required
