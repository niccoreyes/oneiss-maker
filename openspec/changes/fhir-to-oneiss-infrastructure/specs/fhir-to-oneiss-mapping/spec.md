## ADDED Requirements

### Requirement: Required Field Mapping
The mapping service MUST populate all 11 ONEISS required fields from FHIR resources.

#### Scenario: Map required patient identifiers
- **WHEN** FHIR Patient and Encounter resources are provided
- **THEN** the system SHALL populate: Pat_Facility_No, Status, rstatuscode, date_report, time_report, reg_no, tempreg_no, hosp_no, hosp_reg_no, hosp_cas_no, ptype_code

### Requirement: Name Splitting Logic
The mapping service MUST parse FHIR Patient.name text into First, Middle, and Last name components.

#### Scenario: Split "Juan Santos Dela Cruz"
- **WHEN** Patient.name.text is "Juan Santos Dela Cruz"
- **THEN** Pat_First_Name = "Juan", Pat_Middle_Name = "Santos", Pat_Last_Name = "Dela Cruz"

#### Scenario: Handle suffix/gender orientation
- **WHEN** Patient.name.text includes suffixes or gender orientation
- **THEN** the system SHALL map according to PH naming conventions

### Requirement: Geographic Code Resolution
The mapping service MUST convert FHIR address text to numeric geographic codes using reference tables.

#### Scenario: Map region by name
- **WHEN** Patient address contains "CALABARZON" or "Region IV-A"
- **THEN** the system SHALL lookup and populate Pat_Current_Address_Region with code "04"

#### Scenario: Map province by name
- **WHEN** Patient address contains "Batangas"
- **THEN** the system SHALL lookup and populate Pat_Current_Address_Province with code "0434"

### Requirement: ICD-10 Code Splitting
The mapping service MUST separate ICD-10 codes into nature of injury and external cause categories.

#### Scenario: Identify nature of injury code
- **WHEN** an ICD-10 code does NOT start with V, W, X, or Y (e.g., S41.001A)
- **THEN** it SHALL be mapped to icd_10_nature_er field

#### Scenario: Identify external cause code
- **WHEN** an ICD-10 code starts with V, W, X, or Y (e.g., W34.00)
- **THEN** it SHALL be mapped to icd_10_external_er field

### Requirement: Yes/No Flag Mapping from Observations
The mapping service MUST convert FHIR Observations into ONEISS Y/N flag fields.

#### Scenario: Map external cause flags
- **WHEN** an Observation with code "ext_gun" is present
- **THEN** the system SHALL set ext_gun = "Y" and extract the specification value

#### Scenario: Map nature of injury flags
- **WHEN** an Observation indicates a fracture is present
- **THEN** the system SHALL set noi_frac_clo or noi_frac_ope = "Y"

#### Scenario: Map risk factor flags
- **WHEN** an Observation indicates alcohol involvement
- **THEN** the system SHALL set risk_alcliq = "Y"

#### Scenario: Map safety device flags
- **WHEN** an Observation indicates helmet usage
- **THEN** the system SHALL set safe_helmet = "Y"
