## ADDED Requirements

### Requirement: Geographic Reference Table Loading
The reference table service MUST load geographic reference data (region, province, city) from CSV files.

#### Scenario: Load region reference table
- **WHEN** the service loads ref_region.csv
- **THEN** it SHALL cache region codes and descriptions in memory

#### Scenario: Load province reference table
- **WHEN** the service loads ref_prov.csv
- **THEN** it SHALL cache province codes with region mappings

#### Scenario: Load city reference table
- **WHEN** the service loads ref_citymun.csv
- **THEN** it SHALL cache city codes with province mappings

### Requirement: Code Reference Table Loading
The reference table service MUST load standard code reference tables from CSV files.

#### Scenario: Load patient type table
- **WHEN** the service loads ref_ptype.csv
- **THEN** it SHALL cache patient type codes and descriptions

#### Scenario: Load sex reference table
- **WHEN** the service loads ref_sex.csv
- **THEN** it SHALL cache sex codes for patient gender mapping

#### Scenario: Load injury intent table
- **WHEN** the service loads ref_inj_intent.csv
- **THEN** it SHALL cache injury intent codes from the reference table

### Requirement: External Cause Code Tables
The reference table service MUST load external cause reference tables from CSV files.

#### Scenario: Load burn types table
- **WHEN** the service loads ref_burns.csv
- **THEN** it SHALL cache burn type codes for burn injury mapping

#### Scenario: Load vehicle type table
- **WHEN** the service loads ref_veh_type.csv
- **THEN** it SHALL cache vehicle type codes for transport accidents

#### Scenario: Load place of occurrence table
- **WHEN** the service loads ref_place_occ.csv
- **THEN** it SHALL cache place codes for injury location mapping
