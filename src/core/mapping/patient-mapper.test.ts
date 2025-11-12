import { mapPatient, OneissParams } from './patient-mapper';
import { FhirPatient } from '../fhir/fhir-client';
import referenceTableService from '../reference-tables/reference-table.service';

// Mock reference table service
jest.mock('../reference-tables/reference-table.service');
const mockReferenceTableService = referenceTableService as jest.Mocked<typeof referenceTableService>;

describe('Patient Mapper', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should map basic patient information correctly', () => {
    const fhirPatient: FhirPatient = {
      resourceType: 'Patient',
      id: 'test-patient-1',
      name: [{
        use: 'official',
        family: 'Doe',
        given: ['John', 'H']
      }],
      gender: 'male',
      birthDate: '1990-01-01'
    };

    // Mock the reference table lookup for gender
    mockReferenceTableService.lookupCode.mockReturnValue('M');

    const result = mapPatient(fhirPatient);

    expect(result.Patient_Last_Name).toBe('Doe');
    expect(result.Patient_First_Name).toBe('John');
    expect(result.Patient_Middle_Name).toBe('H');
    expect(result.Patient_Sex).toBe('M'); // from reference table
    expect(result.Patient_Birthdate).toBe('1990-01-01');
    expect(result.Patient_Age).toBeDefined(); // Should calculate age
  });

  test('should map name from text field when given/family not available', () => {
    const fhirPatient: FhirPatient = {
      resourceType: 'Patient',
      id: 'test-patient-2',
      name: [{
        text: 'Smith Jane M'
      }],
      gender: 'female',
      birthDate: '1985-05-15'
    };

    // Mock the reference table lookup for gender
    mockReferenceTableService.lookupCode.mockReturnValue('F');

    const result = mapPatient(fhirPatient);

    expect(result.Patient_Last_Name).toBe('Smith');
    expect(result.Patient_First_Name).toBe('Jane');
    expect(result.Patient_Middle_Name).toBe('M');
    expect(result.Patient_Sex).toBe('F'); // from reference table
    expect(result.Patient_Birthdate).toBe('1985-05-15');
  });

  test('should map address information correctly', () => {
    const fhirPatient: FhirPatient = {
      resourceType: 'Patient',
      id: 'test-patient-3',
      address: [{
        use: 'home',
        line: ['123 Main St', 'Apt 4B'],
        city: 'Manila',
        district: 'Metro Manila',
        state: 'NCR',
        postalCode: '1000',
        country: 'PH'
      }],
      gender: 'male',
      birthDate: '1980-03-10'
    };

    // Mock the reference table lookups for region/province/city
    mockReferenceTableService.lookupProvinceCode.mockReturnValue('NCR_CODE');
    mockReferenceTableService.lookupCityCode.mockReturnValue('MANILA_CODE');

    const result = mapPatient(fhirPatient);

    expect(result.Patient_Province_Code).toBe('NCR_CODE'); // from reference table
    expect(result.Patient_City_Code).toBe('MANILA_CODE');  // from reference table
    expect(result.Patient_Street).toBe('123 Main St, Apt 4B');
    expect(result.Patient_Zip).toBe('1000');
    expect(result.Patient_District).toBe('Metro Manila');
  });

  test('should map identifiers including PhilHealth', () => {
    const fhirPatient: FhirPatient = {
      resourceType: 'Patient',
      id: 'test-patient-4',
      identifier: [{
        use: 'usual',
        type: {
          coding: [{
            system: 'http://terminology.hl7.org/CodeSystem/v2-0203',
            code: 'PhilHealth',
            display: 'PhilHealth'
          }]
        },
        value: 'PH123456789'
      }, {
        use: 'official',
        type: {
          coding: [{
            system: 'http://terminology.hl7.org/CodeSystem/v2-0203',
            code: 'SSN',
            display: 'Social Security Number'
          }]
        },
        value: '123-45-6789'
      }],
      gender: 'female',
      birthDate: '1975-12-20'
    };

    // Mock the reference table lookup for gender
    mockReferenceTableService.lookupCode.mockReturnValue('F');

    const result = mapPatient(fhirPatient);

    expect(result.PhilHealth_ID).toBe('PH123456789');
  });

  test('should handle missing name fields gracefully', () => {
    const fhirPatient: FhirPatient = {
      resourceType: 'Patient',
      id: 'test-patient-5',
      gender: 'other',
      birthDate: '1995-07-07'
    };

    // Mock the reference table lookup for gender
    mockReferenceTableService.lookupCode.mockReturnValue('O');

    const result = mapPatient(fhirPatient);

    expect(result.Patient_Last_Name).toBeUndefined();
    expect(result.Patient_First_Name).toBeUndefined();
    expect(result.Patient_Middle_Name).toBeUndefined();
    expect(result.Patient_Sex).toBe('O');
    expect(result.Patient_Birthdate).toBe('1995-07-07');
  });

  test('should calculate age from birth date', () => {
    const fhirPatient: FhirPatient = {
      resourceType: 'Patient',
      id: 'test-patient-6',
      name: [{
        family: 'Test',
        given: ['User']
      }],
      gender: 'male',
      birthDate: '2000-01-01' // This would make the person 25 years old as of 2025
    };

    // Mock the reference table lookup for gender
    mockReferenceTableService.lookupCode.mockReturnValue('M');

    const result = mapPatient(fhirPatient);
    
    // Age should be calculated and present
    expect(result.Patient_Age).toBeDefined();
    expect(parseInt(result.Patient_Age!)).toBeGreaterThanOrEqual(25);  // At least 25 years old
  });

  test('should handle gender not found in reference tables', () => {
    const fhirPatient: FhirPatient = {
      resourceType: 'Patient',
      id: 'test-patient-7',
      name: [{
        family: 'Test',
        given: ['User']
      }],
      gender: 'unknown',
      birthDate: '1990-01-01'
    };

    // Mock the reference table lookup to return undefined
    mockReferenceTableService.lookupCode.mockReturnValue(undefined);

    const result = mapPatient(fhirPatient);

    // If not found in reference table, should use first letter capitalized
    expect(result.Patient_Sex).toBe('U'); // First letter of "unknown" capitalized
  });
});