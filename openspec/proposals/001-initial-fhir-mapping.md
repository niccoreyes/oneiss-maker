# OpenSpec Proposal: Initial FHIR-to-ONEISS Mapping Implementation

## Summary

Implement the foundational infrastructure for converting PH-RoadSafetyIG FHIR resources to ONEISS XML format, including FHIR client, reference table loader, and core mappers for Patient, Encounter, and Condition resources.

## Motivation

The ONEISS API requires XML submissions with 148+ fields covering patient demographics, injury details, geographic codes, and clinical information. Currently, there is no automated way to convert modern FHIR-based health information systems to this legacy SOAP format. This proposal establishes the core mapping infrastructure needed to bridge these systems.

## Technical Design

### Architecture Overview

```
FHIR Server → FHIR Client → Resource Bundle → Mapper Service → ONEISS Params → XML Generator → SOAP Client → ONEISS API
                        ↓
               Reference Table Service (CSV Cache)
```

### Components to Implement

#### 1. Reference Data Infrastructure
**Priority: HIGH**

Create CSV-based reference table system for geographic and standard codes.

**Implementation Details:**
- `src/reference-tables/reference-table.service.ts`
  - Load all CSV files from `/reference-tables/` directory at startup
  - Cache in memory using Maps for O(1) lookup
  - Provide lookup methods for each table type

- `src/reference-tables/types.ts`
  - Define TypeScript interfaces for each table
  - Example: `Region { regcode: string, regdesc: string }`

**Files Required:**
- CSV files to be provided (17+ tables)

#### 2. FHIR Client Wrapper
**Priority: HIGH**

Create client for fetching FHIR resources from HAPI FHIR server.

**Implementation Details:**
- `src/fhir/fhir-client.ts`
  - Initialize FHIR client with base URL
  - Methods: `getPatient()`, `getEncounter()`, `getConditions()`, `getObservations()`
  - Support search parameters and pagination

- `src/fhir/queries.ts`
  - Predefined queries for injury cases
  - Include necessary `_include` parameters for related resources

#### 3. Core Mappers
**Priority: HIGH**

Implement mappers for the 3 most critical FHIR resources.

**3a. Patient Mapper**
- `src/mappers/patient.mapper.ts`
- Map: name, gender, birthDate, address, identifiers
- Use reference tables for: region, province, city, sex codes
- Required fields: Pat_Facility_No, Status, rstatuscode (configurable defaults)

**3b. Encounter Mapper**
- `src/mappers/encounter.mapper.ts`
- Map: period (consultation date/time), location references
- Extract injury datetime from extensions if available
- Set: date_report, time_report, Encounter_Date, Encounter_Time, inj_date, inj_time

**3c. Condition Mapper**
- `src/mappers/condition.mapper.ts`
- Map: diagnosis text, ICD-10 codes
- **Challenge**: Split ICD-10 into nature vs external cause
  - Nature: Codes NOT starting with V, W, X, Y
  - External: Codes starting with V, W, X, Y
- Extract from: code, clinicalStatus, category

#### 4. XML Generator
**Priority: HIGH**

Create ONEISS XML payload generator.

**Implementation Details:**
- `src/oneiss/xml-generator.ts`
- Accept `OneissParams` interface with all 148 fields
- Generate SOAP envelope with pushInjuryData method call
- Use template-based generation for maintainability
- Validate required fields before generation

**XML Structure:**
```xml
<SOAP-ENV:Envelope>
  <SOAP-ENV:Body>
    <ns:pushInjuryData>
      <Param>
        <!-- 148 fields here -->
      </Param>
    </ns:pushInjuryData>
  </SOAP-ENV:Body>
</SOAP-ENV:Envelope>
```

#### 5. Validation Layer
**Priority: MEDIUM**

Validate required fields before submission.

**Implementation Details:**
- `src/utils/validation.ts`
- **11 REQUIRED fields**: Pat_Facility_No, Status, rstatuscode, date_report, time_report, reg_no, tempreg_no, hosp_no, hosp_reg_no, hosp_cas_no, ptype_code
- Validate data types and formats (dates: YYYY-MM-DD, times: HH:MM:SS)
- Check reference table values exist
- Throw descriptive errors for missing required fields

#### 6. Orchestrator Service
**Priority: MEDIUM**

Coordinate complete workflow from FHIR to ONEISS XML.

**Implementation Details:**
- `src/orchestrator/fhir-to-oneiss.orchestrator.ts`
- Method: `convert(bundle: Bundle) → string` (returns XML)
- Steps:
  1. Extract resources from bundle
  2. Map each resource type
  3. Merge partial parameters
  4. Validate complete parameters
  5. Generate XML
  6. Return XML string or error

#### 7. Test Suite
**Priority: HIGH**

Comprehensive testing for all components.

**Test Files:**
- `tests/fixtures/gunshot-wound-case.json` - Example from API docs
- `tests/unit/patient.mapper.test.ts`
- `tests/unit/encounter.mapper.test.ts`
- `tests/unit/condition.mapper.test.ts`
- `tests/unit/reference-table.service.test.ts`
- `tests/integration/fhir-to-oneiss.test.ts`

**Test Cases:**
- Valid FHIR resources → valid ONEISS XML
- Missing required fields → validation error
- ICD-10 code splitting logic
- Reference table lookups
- Date format conversions

## Implementation Phases

### Phase 1: Infrastructure (Week 1)
- [ ] Set up TypeScript project structure
- [ ] Install dependencies (fhir/r4, xml2js, csv-parser, jest)
- [ ] Create reference table loader service
- [ ] Create FHIR client wrapper
- [ ] Write tests for infrastructure

### Phase 2: Core Mappers (Week 2)
- [ ] Implement patient mapper
- [ ] Implement encounter mapper
- [ ] Implement condition mapper
- [ ] Add comprehensive tests
- [ ] Create FHIR fixtures

### Phase 3: XML Generation (Week 3)
- [ ] Implement XML generator
- [ ] Add validation layer
- [ ] Create orchestrator service
- [ ] Integration testing
- [ ] End-to-end workflow test

### Phase 4: Documentation & Handoff (Week 4)
- [ ] Update OpenSpec documentation
- [ ] Create API documentation
- [ ] Add inline code comments
- [ ] Create usage examples
- [ ] Code review and merge

## Success Criteria

1. **Functionality**
   - Can convert FHIR Patient to ONEISS name/demographics fields
   - Can convert FHIR Encounter to ONEISS date/time fields
   - Can convert FHIR Condition to ONEISS diagnosis/ICD fields
   - Can generate valid ONEISS XML with all 148 fields
   - Passes all unit and integration tests

2. **Code Quality**
   - TypeScript strict mode with no errors
   - 80%+ test coverage
   - Comprehensive error handling
   - Clear logging for debugging

3. **Documentation**
   - All public methods documented
   - Architecture decisions recorded
   - Usage examples provided
   - OpenSpec files updated

## Open Questions

1. **PH-RoadSafetyIG Specifics**: Are there PH-specific extensions we should be aware of for injury datetime, location details, etc.?

2. **Reference Table Format**: What are the exact column headers and formats for the CSV files?

3. **ICD-10 Category Detection**: Should we rely on ICD-10 code ranges (V, W, X, Y) or use explicit categorization from FHIR extensions?

4. **Geographic Code Resolution**: Will FHIR Location resources contain the numeric codes, or do we need to text-match descriptions?

5. **Testing Access**: Can we get test credentials or a test facility number for the ONEISS sandbox?

## Alternatives Considered

### Alternative 1: Direct Database Insertion
Instead of using SOAP API, connect directly to ONEISS database.

**Cons**: Requires database credentials, security concerns, no audit trail, bypasses business logic.

**Decision**: Rejected - API approach is more secure and maintainable.

### Alternative 2: ETL Pipeline with Intermediate Database
Create staging database between FHIR and ONEISS.

**Cons**: Adds complexity, data synchronization challenges, additional infrastructure costs.

**Decision**: Rejected - Direct conversion is simpler and more efficient.

### Alternative 3: Generic Mapping Configuration
Use JSON/YAML configuration files to define mappings.

**Cons**: Difficult to handle complex logic (ICD splitting, geographic lookups), less type-safe, harder to debug.

**Decision**: Rejected - Code-based mappers with TypeScript provide better type safety and flexibility.

## Future Enhancements (Not in Scope)

1. **SOAP Client** - Submit directly to ONEISS API (requires Cloudflare handling)
2. **Batch Processing** - Process multiple injury cases in a single run
3. **Observation Mapper** - Handle injury causes, risk factors, safety devices (Y/N flags)
4. **Location Mapper** - Geographic code resolution with multiple strategies
5. **Error Recovery** - Retry logic, dead letter queue for failed conversions
6. **Monitoring** - Metrics, alerting, audit logs
7. **Web Interface** - UI for manual review and submission

## Dependencies

### Runtime Dependencies
- `fhir/r4` - FHIR R4 resource definitions
- `xml2js` - XML generation
- `csv-parser` - CSV file reading
- `class-validator` - Parameter validation

### Dev Dependencies
- `typescript` - Type checking
- `jest` - Testing framework
- `@types/fhir` - FHIR type definitions
- `ts-node` - TypeScript execution

## Breaking Changes

None - This is initial implementation.

## Migration Guide

Not applicable for initial implementation.

## Rollback Plan

If issues found during testing:
1. Identify failing test cases
2. Review mapper logic for that specific resource
3. Update reference table values if needed
4. Enhance validation layer
5. Re-run test suite

## Security Considerations

- PHI in FHIR resources must be handled per PH Data Privacy Act
- Reference tables may contain sensitive geographic data
- Use environment variables for configuration (no hardcoded secrets)
- Log only non-PHI identifiers
- Validate input to prevent injection attacks

## Affected Components

New files created:
- `src/reference-tables/`
- `src/fhir/`
- `src/mappers/`
- `src/oneiss/`
- `src/orchestrator/`
- `src/utils/`
- `tests/`

Modified files:
- `openspec/project.md` - Link to this proposal
- `openspec/mapping-architecture.md` - Implementation details

## Deployment Notes

1. Place CSV reference tables in `/reference-tables/` before starting
2. Set `ONEISS_FACILITY_NO` environment variable
3. Configure FHIR server URL (default: https://cdr.fhirlab.net/fhir)
4. Run tests before deployment: `npm test`
5. Verify XML output with sample FHIR bundles

## Review Checklist

- [ ] Technical design reviewed and approved
- [ ] Implementation phases sequenced logically
- [ ] Test coverage plan adequate
- [ ] Documentation plan complete
- [ ] Dependencies identified
- [ ] Security considerations addressed
- [ ] Open questions answered or documented
- [ ] Rollback plan documented

## Approval

- [ ] Technical Lead Review
- [ ] Product Owner Approval
- [ ] Security Review (if handling PHI)
