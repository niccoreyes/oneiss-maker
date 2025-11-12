# ONEISS-FHIR Integration - OpenSpec Documentation

This directory contains the technical specifications and architecture documentation for integrating FHIR-based injury data with the ONEISS (Online National Electronic Injury Surveillance System) SOAP API.

## 📚 Documentation Files

### 1. **project.md**
Overview of the project context, tech stack, conventions, and constraints.

**Use this for:**
- Understanding the project purpose and goals
- Reviewing tech stack decisions
- Following code style and architecture patterns
- Understanding domain context and external dependencies

### 2. **mapping-architecture.md**
Detailed technical architecture for FHIR-to-ONEISS data transformation.

**Use this for:**
- Understanding the mapping workflow
- Implementing FHIR resource mappers
- Reference table management strategy
- Handling complex mapping scenarios
- Testing approach and file structure

## 🎯 Quick Start Reference

### Project Purpose
Convert PH-RoadSafetyIG FHIR resources (Patient, Encounter, Condition, Observation, etc.) into ONEISS XML format for injury surveillance submission to the Department of Health.

### Core APIs
- **FHIR Server**: `https://cdr.fhirlab.net/fhir` (HAPI FHIR R4, no auth)
- **ONEISS API**: `https://uhmistrn.doh.gov.ph/oneiss/webservice/` (SOAP, Cloudflare-protected)

### Key Components
1. **FHIR Client** - Fetch resources from FHIR server
2. **Reference Tables** - CSV-based lookup service (cached)
3. **Mappers** - Convert FHIR → ONEISS fields
4. **XML Generator** - Build SOAP payload
5. **SOAP Client** - Submit to ONEISS

### Required Mappings
- ✅ Patient demographics → Personal info (11 required fields)
- ✅ Encounter dates → Injury/consultation timing
- ✅ Condition codes → ICD-10 diagnosis
- ✅ Observations → Injury causes, intent, risk factors
- ✅ Location → Geographic codes (region/province/city)
- ✅ Practitioner → Referring physician

### Mapping Challenges
1. **Geographic codes** - Text-to-numeric code conversion via reference tables
2. **ICD-10 splitting** - Separate nature vs external cause codes
3. **Y/N flags** - Boolean detection from observations
4. **Multi-field groups** - Complex structures (burns with degrees, vehicles with types)

### Testing Strategy
- Unit tests for individual mappers
- Integration tests for end-to-end conversion
- Snapshot testing for XML output
- FHIR fixture-based testing with realistic examples

## 🗂️ Reference Tables Required

When CSV files are provided, place them in `/reference-tables/` directory:

### Required Tables
- `ref_region.csv` - Region codes
- `ref_prov.csv` - Province codes (linked to region)
- `ref_citymun.csv` - City/Municipality codes (linked to province)
- `ref_ptype.csv` - Patient type codes
- `ref_sex.csv` - Sex/gender codes

### Condition-Related Tables
- `ref_inj_intent.csv` - Injury intent (unintentional, self-harm, assault, etc.)

### External Cause Tables
- `ref_first_aid.csv` - First aid codes
- `ref_burns.csv` - Burn type codes
- `ref_drowning.csv` - Drowning circumstances
- `ref_firecracker.csv` - Firecracker types
- `ref_veh_type.csv` - Vehicle types (land, water, air)
- `ref_veh_acctype.csv` - Collision vs non-collision
- `ref_vehicle.csv` - Specific vehicle codes
- `ref_pat_position.csv` - Patient position in vehicle

### Other Tables
- `ref_place_occ.csv` - Place of occurrence codes
- `ractivity.csv` - Activity at time of incident
- `ref_disposition.csv` - Disposition codes
- `ref_outcome.csv` - Outcome codes
- `ref_statushosp.csv` - Status upon reaching hospital
- `ref_mode_transport.csv` - Mode of transport to facility
- `ref_facilities.csv` - Healthcare facilities (NHFR codes)
- `ref_yes_no.csv` - Yes/No flag codes (for validation)

## 📋 ONEISS Response Codes

| Code | Description | Action Required |
|------|-------------|-----------------|
| 100 | Web Service is UP | ✅ Ready to submit |
| 101 | Web Service is under Maintenance | ⏳ Retry later |
| 104 | Success | ✅ Data accepted |

**Note**: The sandbox does not allow viewing submitted data. Validation is via response codes only.

## 🏗️ Implementation Checklist

### Phase 1: Foundation
- [ ] Set up TypeScript project with strict mode
- [ ] Install dependencies (fhir/r4, soap, xml2js)
- [ ] Create basic FHIR client wrapper
- [ ] Load CSV reference tables into memory cache
- [ ] Implement basic lookup service

### Phase 2: Core Mapping
- [ ] Implement Patient → ONEISS mapper
- [ ] Implement Encounter → ONEISS mapper
- [ ] Implement Condition → ONEISS mapper (ICD-10 handling)
- [ ] Implement Observation → ONEISS mapper (Y/N flags)
- [ ] Implement Location → Geographic code mapper
- [ ] Implement XML generator

### Phase 3: Complex Scenarios
- [ ] Handle geographic code resolution strategies
- [ ] Implement ICD-10 code splitting (nature vs external)
- [ ] Handle multi-field groups (burns, vehicles, etc.)
- [ ] Implement complete validation layer
- [ ] Add error handling and logging

### Phase 4: Integration
- [ ] Implement SOAP client with Cloudflare handling
- [ ] Create orchestrator service
- [ ] Add batch processing capability
- [ ] Implement monitoring and metrics

### Phase 5: Testing & Deployment
- [ ] Create FHIR fixtures for test cases
- [ ] Write unit tests for all mappers
- [ ] Write integration tests for end-to-end flow
- [ ] Configure environment variables
- [ ] Deploy to test environment

## 🧪 Test Cases to Create

1. **Gunshot Wound** (from API documentation example)
   - Patient demographics
   - Unintentional intent
   - Gun as external cause
   - No safety device

2. **Motor Vehicle Accident**
   - Vehicle type codes
   - Collision details
   - Position of patient
   - Helmet/seatbelt usage

3. **Burn Injury**
   - Burn degree flags (1st, 2nd, 3rd, 4th)
   - Body surface extent
   - Burn cause (fire, chemical, etc.)

4. **Fall Injury (Elderly)**
   - Age calculation
   - Fall circumstances
   - Place of occurrence
   - Risk factors

5. **Drowning Incident**
   - Water location
   - Drowning type
   - Life vest usage
   - Water type (pool, ocean, etc.)

## 📖 Additional Resources

### FHIR Resources
- FHIR R4 Specification: http://hl7.org/fhir/R4/
- PH-RoadSafetyIG: (to be obtained)
- HAPI FHIR Documentation: https://hapifhir.io/

### ONEISS Documentation
The ONEISS SOAP API documentation is embedded in the WSDL. Use tools like Postman or SoapUI to explore available methods and parameters.

### Sample API Call Structure
```php
// ONEISS API expects this structure
$parameter = array(
  "Data" => array(
    'Pat_Facility_No' => 'DOH000000000000877',
    'Status' => 'E',
    'rstatuscode' => 'V',
    'date_report' => '2016-03-29',
    'time_report' => '08:30:00',
    'reg_no' => 'NM201600100001',
    'tempreg_no' => 'TN0000000100001',
    'hosp_no' => '1065',
    'hosp_reg_no' => '',
    'hosp_cas_no' => '',
    'ptype_code' => 'i',
    // ... all 148 fields
  )
);
```

## 🤝 Contributing

When making changes to this integration:

1. **Update documentation first** - Modify OpenSpec files before implementation
2. **Follow conventions** - Use patterns defined in project.md
3. **Add tests** - Unit and integration tests for all new features
4. **Validate with fixtures** - Use realistic FHIR examples
5. **Document edge cases** - Note any complex mapping scenarios

## 📞 Support

For questions about:
- **FHIR mapping**: Review mapping-architecture.md
- **Reference tables**: Check reference-tables/ directory structure
- **API details**: See project.md External Dependencies
- **Architecture patterns**: See project.md Architecture Patterns
