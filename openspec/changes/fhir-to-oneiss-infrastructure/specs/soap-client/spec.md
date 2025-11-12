## ADDED Requirements

### Requirement: WSDL-Based Client Initialization
The SOAP client MUST initialize using the ONEISS WSDL endpoint.

#### Scenario: Load WSDL from URL
- **WHEN** the client is configured with https://uhmistrn.doh.gov.ph/oneiss/webservice/index.php?wsdl
- **THEN** it SHALL parse the WSDL and create a service proxy

#### Scenario: Handle Cloudflare protection
- **WHEN** the WSDL endpoint is protected by Cloudflare
- **THEN** the client SHALL handle the challenge or use appropriate headers to bypass it

### Requirement: pushInjuryData Method Call
The SOAP client MUST support calling the pushInjuryData method with XML payloads.

#### Scenario: Submit injury data XML
- **WHEN** a valid XML payload is provided to pushInjuryData
- **THEN** the client SHALL submit it to the ONEISS API

#### Scenario: Handle submission errors
- **WHEN** the API returns an error response
- **THEN** the client SHALL raise a descriptive error with the response details

### Requirement: Response Code Handling
The SOAP client MUST correctly interpret ONEISS response codes.

#### Scenario: Handle success (104)
- **WHEN** the API returns response code 104
- **THEN** the client SHALL indicate successful submission

#### Scenario: Handle service up (100)
- **WHEN** the API returns response code 100
- **THEN** the client SHALL indicate the service is available

#### Scenario: Handle maintenance (101)
- **WHEN** the API returns response code 101
- **THEN** the client SHALL indicate the service is under maintenance

### Requirement: Connection Error Handling
The SOAP client MUST handle connection and network errors gracefully.

#### Scenario: Handle network timeout
- **WHEN** a network timeout occurs during submission
- **THEN** the client SHALL retry the request according to configured retry policy

#### Scenario: Handle invalid response
- **WHEN** the API returns an invalid or malformed response
- **THEN** the client SHALL raise an error with diagnostic information
