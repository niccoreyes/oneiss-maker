import { FhirEncounter } from '../fhir/fhir-client';
import { OneissParams } from './patient-mapper';

/**
 * Map FHIR Encounter resource to partial ONEISS parameters (task 2.4.2.1)
 */
export function mapEncounter(fhirEncounter: FhirEncounter): Partial<OneissParams> {
  const result: Partial<OneissParams> = {};

  // Map consultation date/time (task 2.4.2.2)
  if (fhirEncounter.period?.start) {
    // Parse the start date to separate date and time
    const startDate = new Date(fhirEncounter.period.start);
    result.Encounter_Date = startDate.toISOString().split('T')[0]; // YYYY-MM-DD format
    result.Encounter_Time = startDate.toTimeString().substring(0, 5); // HH:MM format

    // Also set Injury_Date if it's not already set
    if (!result.Injury_Date) {
      result.Injury_Date = result.Encounter_Date;
    }
  }

  // Extract injury datetime from FHIR extensions if present (task 2.4.2.3)
  // Note: This depends on the specific FHIR extension used to store injury date/time
  // In a real implementation, you'd check for specific extensions
  if (fhirEncounter.meta?.extension) {
    for (const ext of fhirEncounter.meta.extension) {
      if (ext.url === 'http://example.org/injury-datetime' && ext.valueDateTime) {
        const injuryDate = new Date(ext.valueDateTime);
        result.Injury_Date = injuryDate.toISOString().split('T')[0];
        break;
      }
    }
  }

  // Map date_report and time_report (when reported) (task 2.4.2.4)
  result.Date_Report = new Date().toISOString().split('T')[0]; // Today's date as report date
  result.Time_Report = new Date().toTimeString().substring(0, 5); // Current time

  // Map encounter type
  if (fhirEncounter.type && fhirEncounter.type.length > 0) {
    const coding = fhirEncounter.type[0].coding?.[0];
    if (coding) {
      result.Encounter_Type = coding.display || coding.code;
    }
  }

  // Map class
  if (fhirEncounter.class) {
    result.Encounter_Facility_Type = fhirEncounter.class.display || fhirEncounter.class.code;
  }

  // Map status
  if (fhirEncounter.status) {
    // This could map to a discharge status in some contexts
    result.Discharge_Status = fhirEncounter.status;
  }

  return result;
}

export default mapEncounter;