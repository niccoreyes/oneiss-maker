import { FhirCondition } from '../fhir/fhir-client';
import { OneissParams } from './patient-mapper';

/**
 * Map FHIR Condition resource to partial ONEISS parameters (task 2.4.3.1)
 */
export function mapCondition(fhirCondition: FhirCondition): Partial<OneissParams> {
  const result: Partial<OneissParams> = {};

  // Map diagnosis text to Diagnosis field (task 2.4.3.2)
  if (fhirCondition.code?.coding && fhirCondition.code.coding.length > 0) {
    const coding = fhirCondition.code.coding[0];
    result.Diagnosis = coding.display || coding.code || '';
  }

  // Map ICD-10 codes with splitting logic (task 2.4.3.3-2.4.3.4)
  if (fhirCondition.code?.coding) {
    for (const coding of fhirCondition.code.coding) {
      if (coding.system && coding.system.includes('icd-10')) {
        const icdCode = coding.code;
        if (icdCode) {
          // Nature of injury: codes NOT starting with V, W, X, Y
          if (!['V', 'W', 'X', 'Y'].includes(icdCode.charAt(0).toUpperCase())) {
            if (!result.ICD_10_Nature_ER) {
              result.ICD_10_Nature_ER = icdCode;
            } else {
              // If there are multiple nature codes, we might concatenate them
              result.ICD_10_Nature_ER += `,${icdCode}`;
            }
          } 
          // External cause: codes starting with V, W, X, Y
          else {
            if (!result.ICD_10_External_ER) {
              result.ICD_10_External_ER = icdCode;
            } else {
              // If there are multiple external cause codes, we might concatenate them
              result.ICD_10_External_ER += `,${icdCode}`;
            }
          }
        }
      }
    }
  }

  // Handle multiple conditions (task 2.4.3.5)
  // This function would typically be used in combination with others
  // and the calling code would handle combining results from multiple conditions

  return result;
}

export default mapCondition;