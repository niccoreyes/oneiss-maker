# Reference Tables

CSV-based reference table loader and lookup service for ONEISS codes.

## ADDED Requirements

### Requirement: CSV File Loading
The system SHALL load CSV reference tables from the configured directory at startup.

#### Scenario: Load all CSV files
- **WHEN** the service initializes
- **THEN** it SHALL load all CSV files from the reference tables directory

#### Scenario: Handle loading errors
- **WHEN** a CSV file cannot be loaded or parsed
- **THEN** the system SHALL log an error and continue loading other files

### Requirement: Reference Data Caching
The system SHALL cache reference table data in memory for efficient lookup.

#### Scenario: Cache loaded data
- **WHEN** reference tables are successfully loaded
- **THEN** the data SHALL be cached in memory as key-value maps

#### Scenario: Fast lookup performance
- **WHEN** a code lookup is performed
- **THEN** it SHALL return in O(1) time complexity

### Requirement: Geographic Code Lookup
The system SHALL provide lookup methods for geographic codes (region, province, city).

#### Scenario: Lookup region code by name
- **WHEN** a region name or description is provided
- **THEN** the system SHALL return the corresponding region code

#### Scenario: Lookup province code by name
- **WHEN** a province name or description is provided
- **THEN** the system SHALL return the corresponding province code

#### Scenario: Lookup city code by name
- **WHEN** a city name or description is provided
- **THEN** the system SHALL return the corresponding city code

### Requirement: Standard Code Lookup
The system SHALL provide lookup methods for standard ONEISS code tables.

#### Scenario: Lookup patient type code
- **WHEN** a patient type description is provided
- **THEN** the system SHALL return the corresponding patient type code

#### Scenario: Lookup sex code
- **WHEN** a sex or gender description is provided
- **THEN** the system SHALL return the corresponding sex code

#### Scenario: Lookup injury intent code
- **WHEN** an injury intent description is provided
- **THEN** the system SHALL return the corresponding intent code

### Requirement: External Cause Code Lookup
The system SHALL provide lookup methods for external cause and mechanism codes.

#### Scenario: Lookup burn type code
- **WHEN** a burn type description is provided
- **THEN** the system SHALL return the corresponding burn code

#### Scenario: Lookup vehicle type code
- **WHEN** a vehicle type description is provided
- **THEN** the system SHALL return the corresponding vehicle code

#### Scenario: Lookup place of occurrence code
- **WHEN** a place description is provided
- **THEN** the system SHALL return the corresponding occurrence code

### Requirement: Yes/No Flag Lookup
The system SHALL provide lookup methods for Yes/No flag validations.

#### Scenario: Validate Y/N values
- **WHEN** a Y/N flag value needs to be validated
- **THEN** the system SHALL confirm if it's a valid value from the reference table
