import { OneissParams } from './patient-mapper';

/**
 * Merge multiple partial ONEISS parameter objects into a single object (task 2.4.5.1)
 */
export function mergeParams(...partials: Partial<OneissParams>[]): OneissParams {
  const result: OneissParams = {};
  
  for (const partial of partials) {
    Object.assign(result, partial);
  }
  
  return result;
}

/**
 * Validate required fields in ONEISS parameters (task 2.4.5.2)
 * According to the specs, 11 fields are required.
 */
export function validateRequiredFields(params: OneissParams): { isValid: boolean; errors: string[] } {
  const requiredFields: (keyof OneissParams)[] = [
    'Facility_Code',
    'Patient_Last_Name',
    'Patient_First_Name',
    'Patient_Sex',
    'Patient_Birthdate',
    'Patient_Age',
    'Patient_Region_Code',
    'Patient_Province_Code',
    'Patient_City_Code',
    'Injury_Date',
    'Diagnosis'
  ];

  const errors: string[] = [];

  for (const field of requiredFields) {
    if (!params[field as keyof OneissParams]) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Additional validation for data types (task 2.4.5.3)
 */
export function validateDataTypes(params: OneissParams): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Validate date fields
  if (params.Patient_Birthdate && !isValidDate(params.Patient_Birthdate)) {
    errors.push('Invalid date format for Patient_Birthdate, expected YYYY-MM-DD');
  }

  if (params.Injury_Date && !isValidDate(params.Injury_Date)) {
    errors.push('Invalid date format for Injury_Date, expected YYYY-MM-DD');
  }

  if (params.Encounter_Date && !isValidDate(params.Encounter_Date)) {
    errors.push('Invalid date format for Encounter_Date, expected YYYY-MM-DD');
  }

  // Validate numeric fields
  if (params.Patient_Age && !/^\d+$/.test(params.Patient_Age)) {
    errors.push('Patient_Age must be a numeric value');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Combined validation function (task 2.4.5.3)
 */
export function validateParams(params: OneissParams): { isValid: boolean; errors: string[] } {
  const requiredValidation = validateRequiredFields(params);
  const typeValidation = validateDataTypes(params);

  const allErrors = [...requiredValidation.errors, ...typeValidation.errors];

  return {
    isValid: allErrors.length === 0,
    errors: allErrors
  };
}

/**
 * Helper function to validate date format (YYYY-MM-DD)
 */
function isValidDate(dateString: string): boolean {
  // Check if the date string matches the expected format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  // Check if it's a valid date
  const date = new Date(dateString);
  return date.toISOString().split('T')[0] === dateString;
}

export { validateRequiredFields, validateDataTypes };