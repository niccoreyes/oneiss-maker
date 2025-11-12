# FHIR-to-ONEISS Mapping

Core mapping logic to convert FHIR R4 resources to ONEISS parameters.

## ADDED Requirements

### Requirement: Patient Demographics Mapping
The system SHALL map FHIR Patient resources to ONEISS patient demographic fields.

#### Scenario: Map patient name
- **WHEN** a FHIR Patient with name information is provided
- **THEN** the system SHALL populate ONEISS fields: Pat_Last_Name, Pat_First_Name, Pat_Middle_Name

#### Scenario: Map patient gender
- **WHEN** a FHIR Patient with gender is provided
- **THEN** the system SHALL lookup and populate the ONEISS sex code from reference tables

#### Scenario: Map patient birth date
- **WHEN** a FHIR Patient with birthDate is provided
- **THEN** the system SHALL populate the ONEISS Pat_Date_of_Birth field in YYYY-MM-DD format

#### Scenario: Map patient address
- **WHEN** a FHIR Patient with address is provided
- **THEN** the system SHALL lookup region/province/city codes and populate geographic fields

#### Scenario: Map patient identifiers
- **WHEN** a FHIR Patient with identifiers (e.g., PhilHealth) is provided
- **THEN** the system SHALL populate the corresponding ONEISS identifier fields

### Requirement: Encounter Mapping
The system SHALL map FHIR Encounter resources to ONEISS encounter and injury timing fields.

#### Scenario: Map consultation date and time
- **WHEN** a FHIR Encounter with period information is provided
- **THEN** the system SHALL populate Encounter_Date and Encounter_Time fields

#### Scenario: Map injury date and time
- **WHEN** a FHIR Encounter with injury datetime extension is provided
- **THEN** the system SHALL populate inj_date and inj_time fields

### Requirement: Condition Mapping
The system SHALL map FHIR Condition resources to ONEISS diagnosis and ICD-10 fields.

#### Scenario: Map diagnosis text
- **WHEN** a FHIR Condition with code.display is provided
- **THEN** the system SHALL populate the ONEISS Diagnosis field

#### Scenario: Split ICD-10 codes
- **WHEN** FHIR Conditions with ICD-10 codes are provided
- **THEN** the system SHALL separate codes into icd_10_nature_er (non-V/W/X/Y) and icd_10_external_er (V/W/X/Y)

### Requirement: Observation Mapping
The system SHALL map FHIR Observation resources to ONEISS injury details, causes, and risk factors.

#### Scenario: Map injury intent
- **WHEN** a FHIR Observation with injury intent is provided
- **THEN** the system SHALL populate the inj_intent_code field

#### Scenario: Map external causes
- **WHEN** FHIR Observations with external causes (gun, fall, burn, etc.) are provided
- **THEN** the system SHALL set corresponding Y/N flags and specification fields

#### Scenario: Map nature of injury details
- **WHEN** FHIR Observations with injury types (abrasion, fracture, burn, etc.) are provided
- **THEN** the system SHALL set corresponding Y/N flags and details fields

#### Scenario: Map risk factors
- **WHEN** FHIR Observations with risk factors (alcohol, mobile use, etc.) are provided
- **THEN** the system SHALL set corresponding risk Y/N flags

#### Scenario: Map safety devices
- **WHEN** FHIR Observations with safety device information is provided
- **THEN** the system SHALL set corresponding safety Y/N flags

### Requirement: Location Mapping
The system SHALL map FHIR Location resources to ONEISS place of injury occurrence fields.

#### Scenario: Map place of injury
- **WHEN** a FHIR Location or Address is provided for injury location
- **THEN** the system SHALL lookup and populate place_occ_code fields

### Requirement: Required Field Validation
The system SHALL validate that all ONEISS required fields are populated before submission.

#### Scenario: Validate required fields present
- **WHEN** all required fields are populated
- **THEN** the system SHALL pass validation

#### Scenario: Detect missing required fields
- **WHEN** required fields are missing or empty
- **THEN** the system SHALL raise an error with details of missing fields
