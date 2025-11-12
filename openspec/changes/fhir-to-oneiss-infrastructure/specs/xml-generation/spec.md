## ADDED Requirements

### Requirement: SOAP Envelope Template
The XML generator MUST use a template-based approach for generating SOAP envelopes.

#### Scenario: Generate valid SOAP structure
- **WHEN** ONEISS parameters are provided to the generator
- **THEN** it SHALL produce a well-formed SOAP 1.1 envelope with proper namespaces

#### Scenario: Include pushInjuryData method
- **WHEN** generating XML for injury data submission
- **THEN** the SOAP body SHALL contain the pushInjuryData method call

### Requirement: Field Serialization
The XML generator MUST serialize all 148 ONEISS parameter fields to XML elements.

#### Scenario: Serialize patient demographic fields
- **WHEN** patient name and demographic parameters are provided
- **THEN** the XML SHALL contain elements: Pat_Last_Name, Pat_First_Name, Pat_Middle_Name, Pat_Sex, Pat_Date_of_Birth

#### Scenario: Serialize encounter timing fields
- **WHEN** date and time parameters are provided
- **THEN** the XML SHALL contain elements: date_report, time_report, Encounter_Date, Encounter_Time, inj_date, inj_time

#### Scenario: Serialize injury detail flags
- **WHEN** injury nature and external cause flags are provided
- **THEN** the XML SHALL contain corresponding Y/N flag elements for all injury types

### Requirement: Parameter Validation Before Generation
The XML generator MUST validate that all required fields are present before generating XML.

#### Scenario: Detect missing required fields
- **WHEN** required fields are missing from the parameters
- **THEN** the generator SHALL raise a validation error with details of missing fields

#### Scenario: Validate date formats
- **WHEN** date parameters do not match YYYY-MM-DD format
- **THEN** the generator SHALL raise a validation error

#### Scenario: Validate time formats
- **WHEN** time parameters do not match HH:MM:SS format
- **THEN** the generator SHALL raise a validation error
