import { FhirPatient } from '../fhir/fhir-client';
import referenceTableService from '../reference-tables/reference-table.service';

export interface OneissParams {
  // Required fields (11 required fields)
  Facility_Code?: string;
  Patient_Last_Name?: string;
  Patient_First_Name?: string;
  Patient_Middle_Name?: string;
  Patient_Sex?: string;
  Patient_Birthdate?: string;
  Patient_Age?: string;
  Patient_Region_Code?: string;
  Patient_Province_Code?: string;
  Patient_City_Code?: string;
  Injury_Date?: string;

  // Additional fields
  Patient_Zip?: string;
  Patient_Street?: string;
  Patient_District?: string;
  Patient_Suffix?: string;
  Patient_Name_Extension?: string;
  Patient_Type?: string;
  Patient_Category?: string;
  Patient_Citizenship?: string;
  Patient_Occupation?: string;
  Encounter_Date?: string;
  Encounter_Time?: string;
  Encounter_Type?: string;
  Encounter_Facility_Type?: string;
  Encounter_Department?: string;
  Discharge_Date?: string;
  Discharge_Time?: string;
  Discharge_Type?: string;
  Discharge_Status?: string;
  Date_Report?: string;
  Time_Report?: string;
  Patient_Contact_No?: string;
  Patient_Email?: string;
  Informant_Name?: string;
  Informant_Relationship?: string;
  Informant_Contact_No?: string;
  Diagnosis?: string;
  ICD_10_Nature_ER?: string;
  ICD_10_External_ER?: string;
  ICD_10_Nature_FU?: string;
  ICD_10_External_FU?: string;
  noi_injury_poisoning?: string;
  noi_fracture?: string;
  noi_dislocation?: string;
  noi_sprain_strain?: string;
  noi_internal_organ?: string;
  noi_laceration?: string;
  noi_superficial_injury?: string;
  noi_foreign_body?: string;
  noi_amputation?: string;
  noi_burn?: string;
  noi_drug_effect?: string;
  noi_procedure_complication?: string;
  noi_thermal?: string;
  noi_chemical_burn?: string;
  noi_other_nature_injury?: string;
  ext_fall?: string;
  ext_fire_hot_substances?: string;
  ext_firearms?: string;
  ext_blow_perforated_weapon?: string;
  ext_sharp_instruments?: string;
  ext_transport_accident?: string;
  ext_machinery_accident?: string;
  ext_bite_sting?: string;
  ext_overexertion?: string;
  ext_deliberate_self_harm?: string;
  ext_assault_homicide?: string;
  ext_terrorism?: string;
  ext_accidental?: string;
  ext_intentional_purpose?: string;
  ext_adverse_drug_reactions?: string;
  ext_unspecified?: string;
  ext_other_external_cause?: string;
  inj_intent_code?: string;
  inj_place_occurrence?: string;
  inj_activity?: string;
  inj_activity_place?: string;
  inj_occurrence_place?: string;
  safe_helmet?: string;
  safe_seatbelt?: string;
  safe_airbag?: string;
  safe_life_jacket?: string;
  safe_none?: string;
  safe_other_device?: string;
  risk_alcliq?: string;
  risk_tobacco?: string;
  risk_drugs?: string;
  risk_medication?: string;
  risk_sleep?: string;
  risk_none?: string;
  risk_other_risk_factor?: string;
  Pat_Height?: string;
  Pat_Weight?: string;
  Pat_BMI?: string;
  Pat_Physical_Finding?: string;
  Pat_Allergies?: string;
  Pat_Concomitant_Med?: string;
  Pat_Prev_History_Injury?: string;
  Pat_Preg_status?: string;
  Pat_Lactating_status?: string;
  Prov_Healthcare_Facility?: string;
  Prov_Healthcare_Facility_Other?: string;
  Prov_Attending_Physician?: string;
  Prov_Adm_Med_Staff_Name?: string;
  Prov_Adm_Med_Staff_Designation?: string;
  Prov_Referring_Physician?: string;
  Prov_Referring_Facility?: string;
  Prov_Injury_Care_Location?: string;
  Prov_Type_of_Facility?: string;
  Prov_Level_of_Care?: string;
  response_code?: string;
  created_by?: string;
  created_at?: string;
  updated_by?: string;
  updated_at?: string;
  PhilHealth_ID?: string;
}

/**
 * Map FHIR Patient resource to partial ONEISS parameters (task 2.4.1.1)
 */
export function mapPatient(fhirPatient: FhirPatient): Partial<OneissParams> {
  const result: Partial<OneissParams> = {};

  // Map name fields (task 2.4.1.2)
  if (fhirPatient.name && fhirPatient.name.length > 0) {
    const name = fhirPatient.name[0]; // Use the first name entry
    
    if (name.family) {
      result.Patient_Last_Name = name.family;
    }
    
    if (name.given && name.given.length > 0) {
      result.Patient_First_Name = name.given[0];
      
      // If there are multiple given names, treat the second as middle name
      if (name.given.length > 1) {
        result.Patient_Middle_Name = name.given[1];
      }
    }
    
    // If there's only a text field, try to split it
    if (name.text && !result.Patient_First_Name && !result.Patient_Last_Name) {
      const nameParts = name.text.split(' ');
      if (nameParts.length >= 2) {
        result.Patient_Last_Name = nameParts[0];
        result.Patient_First_Name = nameParts[1];
        if (nameParts.length > 2) {
          result.Patient_Middle_Name = nameParts.slice(2).join(' ');
        }
      }
    }
  }

  // Map gender to sex code using reference table lookup (task 2.4.1.3)
  if (fhirPatient.gender) {
    // We'll use the reference table to convert gender to the ONEISS code
    // This will depend on the actual reference table format
    const genderCode = referenceTableService.lookupCode('gender', fhirPatient.gender);
    result.Patient_Sex = genderCode || fhirPatient.gender.charAt(0).toUpperCase();
  }

  // Map birth date (task 2.4.1.4)
  if (fhirPatient.birthDate) {
    result.Patient_Birthdate = fhirPatient.birthDate;
    
    // Calculate age based on birth date if needed
    // This is a simple calculation; in real implementation you might want to be more precise
    const birthDate = new Date(fhirPatient.birthDate);
    const ageDifMs = Date.now() - birthDate.getTime();
    const ageDate = new Date(ageDifMs);
    const age = Math.abs(ageDate.getUTCFullYear() - 1970);
    result.Patient_Age = age.toString();
  }

  // Map address to region/province/city codes (task 2.4.1.5)
  if (fhirPatient.address && fhirPatient.address.length > 0) {
    const address = fhirPatient.address[0]; // Use the first address
    
    if (address.state) { // State usually corresponds to province
      const provinceCode = referenceTableService.lookupProvinceCode(address.state);
      result.Patient_Province_Code = provinceCode || address.state;
    }
    
    if (address.city) {
      const cityCode = referenceTableService.lookupCityCode(address.city);
      result.Patient_City_Code = cityCode || address.city;
    }
    
    if (address.line && address.line.length > 0) {
      result.Patient_Street = address.line.join(', ');
    }
    
    if (address.postalCode) {
      result.Patient_Zip = address.postalCode;
    }
    
    if (address.district) {
      result.Patient_District = address.district;
    }
  }

  // Map identifiers (PhilHealth, etc.) (task 2.4.1.6)
  if (fhirPatient.identifier && fhirPatient.identifier.length > 0) {
    for (const identifier of fhirPatient.identifier) {
      if (identifier.type?.coding) {
        for (const coding of identifier.type.coding) {
          if (coding.display === 'PhilHealth' || coding.code === 'PhilHealth' || coding.system?.includes('philhealth')) {
            result.PhilHealth_ID = identifier.value;
            break;
          }
        }
      }
      
      // Also look for other common identifier systems
      if (identifier.value && !result.PhilHealth_ID) {
        // If we can't determine the type, we might just store the first available identifier
        result.PhilHealth_ID = identifier.value;
      }
    }
  }

  return result;
}

export default mapPatient;