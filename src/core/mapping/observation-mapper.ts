import { FhirObservation } from '../fhir/fhir-client';
import { OneissParams } from './patient-mapper';

/**
 * Map FHIR Observations to partial ONEISS parameters (task 2.4.4.1)
 */
export function mapObservations(fhirObservations: FhirObservation[]): Partial<OneissParams> {
  const result: Partial<OneissParams> = {};

  for (const observation of fhirObservations) {
    // Map injury intent (inj_intent_code) from observation.code (task 2.4.4.2)
    if (observation.code?.coding) {
      for (const coding of observation.code.coding) {
        if (coding.system && (coding.system.includes('injury-intent') || coding.system.includes('injury-cause'))) {
          // Map common injury intent values to ONEISS codes
          switch (coding.code?.toLowerCase()) {
            case 'accident':
            case 'accidental':
              result.inj_intent_code = '3';
              break;
            case 'intentional':
            case 'intentional-injury':
              result.inj_intent_code = '2';
              break;
            case 'assault':
              result.inj_intent_code = '2';
              break;
            case 'self-harm':
            case 'suicide':
              result.inj_intent_code = '1';
              break;
            default:
              result.inj_intent_code = coding.code;
          }
        }
      }
    }

    // Map external causes Y/N flags (task 2.4.4.3)
    if (observation.code?.coding) {
      for (const coding of observation.code.coding) {
        switch (coding.code) {
          case 'ext_gun':
            result.ext_firearms = 'Y';
            break;
          case 'ext_fall':
            result.ext_fall = 'Y';
            break;
          case 'ext_burn':
            result.ext_fire_hot_substances = 'Y';
            break;
          // Add more as needed
        }
      }
    }

    // Map nature of injury Y/N flags (task 2.4.4.4)
    if (observation.code?.coding) {
      for (const coding of observation.code.coding) {
        switch (coding.code) {
          case 'noi_fracture':
            result.noi_fracture = 'Y';
            break;
          case 'noi_burn':
            result.noi_burn = 'Y';
            break;
          // Add more as needed
        }
      }
    }

    // Map risk factors (task 2.4.4.5)
    if (observation.code?.coding) {
      for (const coding of observation.code.coding) {
        switch (coding.code) {
          case 'risk_alcohol':
          case 'risk_alcliq':
            result.risk_alcliq = 'Y';
            break;
          case 'risk_sleep':
            result.risk_sleep = 'Y';
            break;
          // Add more as needed
        }
      }
    }

    // Map safety devices (task 2.4.4.6)
    if (observation.code?.coding) {
      for (const coding of observation.code.coding) {
        switch (coding.code) {
          case 'safe_helmet':
            result.safe_helmet = 'Y';
            break;
          case 'safe_seatbelt':
            result.safe_seatbelt = 'Y';
            break;
          // Add more as needed
        }
      }
    }
  }

  return result;
}

export default mapObservations;