# FHIR-to-ONEISS Mapping Architecture

## Overview
This document describes the technical approach for converting FHIR R4 resources (per PH-RoadSafetyIG) into the ONEISS XML format for injury surveillance submission.

## Architecture Components

### 1. FHIR Data Retrieval Layer
**Responsibility**: Fetch FHIR resources from the HAPI FHIR server

```
FhirClient
  ├── searchByPatient(patientId)
  ├── getResourceById(resourceType, id)
  ├── searchEncountersByDateRange(start, end)
  └── getAllRelatedResources(baseResource)
```

**Key Resources to Fetch**:
- **Patient**: Core demographics and identifiers
- **Encounter**: Visit context, dates, location
- **Condition**: Primary diagnosis with ICD-10 codes
- **Observation**: Injuries, external causes, risk factors, safety devices
- **Location**: Place of injury occurrence
- **Practitioner**: Provider information

### 2. Reference Data Management
**Responsibility**: Load and cache CSV reference tables

```
ReferenceTableService
  ├── loadAllTables(csvDirectory)
  ├── lookupRegionCode(regionName) → string
  ├── lookupProvinceCode(provinceName) → string
  ├── lookupCityCode(cityName) → string
  ├── lookupCode(tableName, description) → string
  └── getYesNoValue(condition) → 'Y' | 'N'
```

**Cached Tables**:
- ref_region (regcode, regdesc)
- ref_prov (provcode, provdesc)
- ref_citymun (citycode, citydesc, provcode)
- ref_ptype (ptype_code, description)
- ref_sex (sex_code, description)
- ref_inj_intent (inj_intent_code, description)
- ref_first_aid (first_aid_code, description)
- ref_yes_no (yes_no_code, description)
- ref_burns (code, description)
- ref_drowning (code, description)
- ref_firecracker (firecracker_code, description)
- ref_veh_type (vehicle_type_id, description)
- ref_veh_acctype (type_code, description)
- ref_vehicle (vehicle_code, description)
- ref_pat_position (position_code, description)
- ref_place_occ (place_occ_code, description)
- ractivity (activity_code, description)
- ref_disposition (disposition_code, description)
- ref_outcome (outcome_code, description)
- ref_statushosp (status_code, description)
- ref_mode_transport (code, description)
- ref_facilities (hfhudcode, facility_name)

### 3. FHIR-to-ONEISS Mapper
**Responsibility**: Transform FHIR resource bundle into ONEISS parameter object

```
OneissDataMapper
  ├── mapPatient(fhirPatient) → Partial<OneissParams>
  ├── mapEncounter(fhirEncounter) → Partial<OneissParams>
  ├── mapCondition(fhirCondition) → Partial<OneissParams>
  ├── mapObservations(fhirObservations[]) → Partial<OneissParams>
  ├── mapLocation(fhirLocation) → Partial<OneissParams>
  └── buildCompleteParams(allPartials) → OneissParams
```

**Mapping Strategy by Resource**:

#### Patient → Personal Information
```typescript
// FHIR Patient
{
  name: [{ family, given[], text }],
  gender: "male",
  birthDate: "1988-10-06",
  address: [{
    line: ["..."],
    city: "Quezon City",
    state: "Metro Manila",
    country: "PH"
  }],
  identifier: [{ value: "20263849249", type: { text: "PhilHealth" } }]
}

// ONEISS Fields
{
  Pat_Last_Name: "Delacruz",
  Pat_First_Name: "Juan",
  Pat_Middle_Name: "Santos",
  Pat_Sex: "M",  // from ref_sex table
  Pat_Date_of_Birth: "1988-10-06",
  Pat_Current_Address_Region: "13",  // lookup via ref_region
  Pat_Current_Address_Province: "1374",  // lookup via ref_prov
  Pat_Current_Address_City: "137401",  // lookup via ref_citymun
  Pat_Phil_Health_No: "20263849249"
}
```

#### Encounter → Injury Event Timing
```typescript
// FHIR Encounter
{
  period: {
    start: "2016-03-30T08:27:25+08:00"
  },
  extension: [
    {
      url: "http://phrs.who.int/fhir/ext/injury-datetime",
      valueDateTime: "2016-03-30T07:38:02+08:00"
    }
  ]
}

// ONEISS Fields
{
  Encounter_Date: "2016-03-30",
  Encounter_Time: "08:27:25",
  inj_date: "2016-03-30",
  inj_time: "07:38:02"
}
```

#### Condition → Diagnosis & ICD Codes
```typescript
// FHIR Condition
{
  code: {
    coding: [{
      system: "http://hl7.org/fhir/sid/icd-10",
      code: "S41.001A",
      display: "Open wound of shoulder"
    }]
  },
  clinicalStatus: "active",
  category: [{
    coding: [{
      system: "http://terminology.hl7.org/CodeSystem/condition-category",
      code: "encounter-diagnosis"
    }]
  }]
}

// ONEISS Fields (need to split nature vs external)
{
  Diagnosis: "Open wound of shoulder",
  icd_10_nature_er: "S41.001A",  // for ER/OUP
  icd_10_external_er: "W34.00",   // external cause (from separate observation)
}
```

#### Observations → Injury Details, Causes, Risk Factors
```typescript
// FHIR Observation - Injury Intent
{
  code: {
    coding: [{
      system: "http://phrs.who.int/fhir/valueset/injury-intent",
      code: "1",
      display: "Unintentional"
    }]
  },
  valueCodeableConcept: {
    text: "Unintentional injury"
  }
}

// ONEISS Field
{
  inj_intent_code: "1"  // from ref_inj_intent
}

// FHIR Observation - External Cause
{
  code: {
    coding: [{
      system: "http://phrs.who.int/fhir/valueset/external-cause",
      code: "ext_gun"
    }]
  },
  valueString: "MAGNUM 357 PISTOL"
}

// ONEISS Fields
{
  ext_gun: "Y",
  ext_gun_sp: "MAGNUM 357 PISTOL"
}

// FHIR Observation - Safety Device
{
  code: {
    coding: [{
      system: "http://phrs.who.int/fhir/valueset/safety-device",
      code: "helmet"
    }]
  },
  valueBoolean: true
}

// ONEISS Fields
{
  safe_helmet: "Y"
}
```

### 4. XML Generator
**Responsibility**: Convert ONEISS parameter object to XML format

```typescript
interface OneissXmlGenerator {
  generatePushInjuryDataXml(params: OneissParams): string;
}
```

**XML Structure**:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<SOAP-ENV:Envelope xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/">
  <SOAP-ENV:Body>
    <ns:pushInjuryData>
      <Param>
        <Pat_Facility_No>DOH000000000000877</Pat_Facility_No>
        <Status>E</Status>
        <rstatuscode>V</rstatuscode>
        <date_report>2016-03-29</date_report>
        <time_report>08:30:00</time_report>
        <!-- ... all 148 fields ... -->
      </Param>
    </ns:pushInjuryData>
  </SOAP-ENV:Body>
</SOAP-ENV:Envelope>
```

### 5. SOAP Client
**Responsibility**: Submit XML to ONEISS API

```
OneissSoapClient
  ├── initialize(wsdlUrl)
  ├── pushInjuryData(xmlPayload) → Promise<OneissResponse>
  └── handleCloudflareChallenge() → Promise<void>
```

**Response Handling**:
```typescript
interface OneissResponse {
  response_code: string;      // 100, 101, 104
  response_desc: string;      // "Success", "Web Service is UP"
  response_datetime: string;  // "June 15, 2013 1:43 AM"
  response_value?: any;       // Optional return value
}
```

Response Codes:
- `100`: Web Service is UP
- `101`: Web Service is under Maintenance
- `104`: Success

### 6. Orchestration Service
**Responsibility**: Coordinate the entire workflow

```
FhirToOneissOrchestrator
  └── processInjuryCase(fhirBundle) → Promise<OneissResponse>
      ├── Step 1: Extract resources from bundle
      ├── Step 2: Map each resource to partial params
      ├── Step 3: Merge all partials
      ├── Step 4: Validate required fields
      ├── Step 5: Generate XML
      ├── Step 6: Submit to ONEISS
      └── Step 7: Return response
```

## Mapping Complexity Handling

### Challenge 1: Geographic Code Resolution
**Problem**: ONEISS requires numeric codes for region, province, city
**Solution**: Multiple strategies
```typescript
// Strategy A: Text matching
const regionCode = referenceTables.findRegionByName("IV-A CALABARZON");

// Strategy B: PH-Naming convention
const regionCode = referenceTables.findRegionByNamePattern("CALABARZON");

// Strategy C: FHIR extension (if available)
const regionCode = patient.address[0].extension
  .find(ext => ext.url === "http://phrs.who.int/fhir/ext/region-code")
  ?.valueString;
```

### Challenge 2: ICD-10 Code Splitting
**Problem**: ONEISS separates nature of injury vs external cause
**Solution**: Use FHIR Condition.code.category
```typescript
// Nature of Injury
const natureOfInjury = conditions.find(c =>
  c.code.coding.some(code => code.system.includes("icd-10") && !code.code.startsWith("V") && !code.code.startsWith("W") && !code.code.startsWith("X") && !code.code.startsWith("Y"))
);

// External Cause
const externalCause = conditions.find(c =>
  c.code.coding.some(code => code.system.includes("icd-10") && /^[VWXY]/.test(code.code))
);
```

### Challenge 3: Y/N Flag Detection from Observations
**Problem**: ONEISS uses dozens of Y/N fields for injuries, causes, risk factors
**Solution**: Observation-based pattern matching
```typescript
// Check for each injury type
const noi_abrasion = observations.some(obs =>
  obs.code.coding.some(code =>
    code.code === "noi_abrasion" || code.display?.toLowerCase().includes("abrasion")
  )
) ? "Y" : "N";

// Check for external causes
const ext_gun = observations.some(obs =>
  obs.code.coding.some(code => code.code === "ext_gun")
) ? "Y" : "N";

// Check for risk factors
const risk_alcliq = observations.some(obs =>
  obs.code.coding.some(code => code.code === "alcohol")
) ? "Y" : "N";

// Check for safety devices
const safe_helmet = observations.some(obs =>
  obs.code.coding.some(code => code.code === "helmet") && obs.valueBoolean === true
) ? "Y" : "N";
```

### Challenge 4: Multi-field Grouping
**Problem**: Some data requires multiple fields (e.g., burns with degrees)
**Solution**: Complex observation mapping
```typescript
// Burn detection
const burnObservation = observations.find(obs =>
  obs.code.coding.some(code => code.code === "ext_burn_r")
);

if (burnObservation) {
  params.ext_burn_r = "Y";
  params.ref_burn_code = burnObservation.valueCodeableConcept?.coding[0]?.code || "";
  params.ext_burn_sp = burnObservation.valueString || "";

  // Burn degrees
  params.noi_burn1 = observations.some(obs =>
    obs.code.coding.some(code => code.code === "1st-degree")
  ) ? "Y" : "N";

  params.noi_burn2 = observations.some(obs =>
    obs.code.coding.some(code => code.code === "2nd-degree")
  ) ? "Y" : "N";

  params.noi_burn3 = observations.some(obs =>
    obs.code.coding.some(code => code.code === "3rd-degree")
  ) ? "Y" : "N";

  params.noi_burn4 = observations.some(obs =>
    obs.code.coding.some(code => code.code === "4th-degree")
  ) ? "Y" : "N";
}
```

## Testing Strategy

### Unit Tests (Per Mapper)
```typescript
describe('PatientMapper', () => {
  it('should map FHIR patient name to ONEISS name fields', () => {
    const fhirPatient = createMockPatient({
      name: [{ family: 'Delacruz', given: ['Juan'], text: 'Juan Delacruz' }]
    });
    const result = mapFhirPatientToOneiss(fhirPatient);
    expect(result.Pat_Last_Name).toBe('Delacruz');
    expect(result.Pat_First_Name).toBe('Juan');
  });
});
```

### Integration Tests (End-to-End)
```typescript
describe('FhirToOneissIntegration', () => {
  it('should convert complete injury case to ONEISS XML', async () => {
    const fhirBundle = loadFixture('gunshot-wound-case.json');

    const orchestrator = new FhirToOneissOrchestrator();
    const xml = await orchestrator.generateXml(fhirBundle);

    expect(xml).toContain('<Pat_Last_Name>Platon</Pat_Last_Name>');
    expect(xml).toContain('<ext_gun>Y</ext_gun>');
    expect(xml).toContain('<ext_gun_sp>MAGNUM 357 PISTOL</ext_gun_sp>');
  });
});
```

### FHIR Fixture Examples
Create realistic test cases:
1. **Gunshot wound case** (provided in API docs)
2. **Motor vehicle accident** (with vehicle details)
3. **Burn injury** (with degrees and extent)
4. **Fall injury** (elderly patient)
5. **Drowning** (water-related incident)

## File Structure

```
src/
├── config/
│   ├── oneiss.config.ts          # ONEISS endpoint, SOAP settings
│   ├── fhir.config.ts            # FHIR server URL
│   └── reference-tables.config.ts # CSV paths
│
├── fhir/
│   ├── fhir-client.ts            # FHIR server client
│   ├── types.ts                  # FHIR resource type definitions
│   └── queries.ts                # FHIR search queries
│
├── oneiss/
│   ├── soap-client.ts            # SOAP client wrapper
│   ├── xml-generator.ts          # XML generation
│   └── types.ts                  # ONEISS parameter types
│
├── reference-tables/
│   ├── reference-table.service.ts # CSV loader and cache
│   ├── lookup.service.ts         # Code lookup functions
│   └── types.ts                  # Reference table interfaces
│
├── mappers/
│   ├── patient.mapper.ts         # Patient mapping logic
│   ├── encounter.mapper.ts       # Encounter mapping logic
│   ├── condition.mapper.ts       # Condition/diagnosis mapping
│   ├── observation.mapper.ts     # Injury details, causes, risks
│   ├── location.mapper.ts        # Geographic code mapping
│   └── index.ts                  # Export all mappers
│
├── orchestrator/
│   └── fhir-to-oneiss.orchestrator.ts # Main workflow
│
├── utils/
│   ├── date-formatter.ts         # FHIR to ONEISS date format
│   ├── code-extractor.ts         # ICD-10 parsing
│   └── validation.ts             # Required field validation
│
tests/
├── fixtures/
│   ├── gunshot-wound.json        # FHIR bundle example
│   ├── mva-case.json             # Motor vehicle accident
│   └── burn-injury.json          # Burn case
│
├── unit/
│   ├── patient.mapper.test.ts
│   ├── observation.mapper.test.ts
│   └── reference-table.service.test.ts
│
└── integration/
    └── fhir-to-oneiss.test.ts

reference-tables/
├── ref_region.csv
├── ref_prov.csv
├── ref_citymun.csv
├── ref_ptype.csv
├── ref_sex.csv
├── ref_inj_intent.csv
└── ... (all other reference tables)
```

## Deployment Considerations

### Environment Variables
```bash
# FHIR Server
FHIR_SERVER_URL=https://cdr.fhirlab.net/fhir

# ONEISS API
ONEISS_WSDL_URL=https://uhmistrn.doh.gov.ph/oneiss/webservice/index.php?wsdl
ONEISS_ENDPOINT_URL=https://uhmistrn.doh.gov.ph/oneiss/webservice/
ONEISS_FACILITY_NO=DOH000000000000877

# Reference Tables
REFERENCE_TABLES_PATH=./reference-tables

# Processing
BATCH_SIZE=50
ENABLE_VALIDATION=true
```

### Security
- Reference tables contain sensitive geographic data - store securely
- PHI in FHIR resources must be handled per PH Data Privacy Act
- Log only non-PHI identifiers for debugging
- SOAP traffic over HTTPS (verify certificates)

### Monitoring
- Track successful submissions (response code 104)
- Monitor failed conversions (validation errors)
- Log reference table lookup failures
- Alert on FHIR server connectivity issues
