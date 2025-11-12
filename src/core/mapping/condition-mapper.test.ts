import { mapCondition } from './condition-mapper';
import { FhirCondition } from '../fhir/fhir-client';

describe('Condition Mapper', () => {
  test('should map condition diagnosis correctly', () => {
    const fhirCondition: FhirCondition = {
      resourceType: 'Condition',
      id: 'cond123',
      code: {
        coding: [{
          system: 'http://hl7.org/fhir/sid/icd-10',
          code: 'S82.0XXA',
          display: 'Displaced fracture of neck of unspecified tibia, initial encounter for closed fracture'
        }]
      },
      subject: { reference: 'Patient/123' }
    };

    const result = mapCondition(fhirCondition);

    expect(result.Diagnosis).toBe('Displaced fracture of neck of unspecified tibia, initial encounter for closed fracture');
  });

  test('should split ICD-10 codes to nature and external cause', () => {
    const fhirCondition: FhirCondition = {
      resourceType: 'Condition',
      id: 'cond123',
      code: {
        coding: [
          {
            system: 'http://hl7.org/fhir/sid/icd-10',
            code: 'S82.0XXA',  // Nature of injury - fracture
            display: 'Displaced fracture of neck of unspecified tibia'
          },
          {
            system: 'http://hl7.org/fhir/sid/icd-10',
            code: 'V02.1',  // External cause - pedestrian injured in collision
            display: 'Pedestrian injured in collision'
          }
        ]
      },
      subject: { reference: 'Patient/123' }
    };

    const result = mapCondition(fhirCondition);

    expect(result.ICD_10_Nature_ER).toBe('S82.0XXA');
    expect(result.ICD_10_External_ER).toBe('V02.1');
  });

  test('should handle ICD-10 codes starting with V, W, X, Y as external causes', () => {
    const fhirCondition: FhirCondition = {
      resourceType: 'Condition',
      id: 'cond123',
      code: {
        coding: [{
          system: 'http://hl7.org/fhir/sid/icd-10',
          code: 'V12.3',
          display: 'Pedestrian injured in transport accident'
        }]
      },
      subject: { reference: 'Patient/123' }
    };

    const result = mapCondition(fhirCondition);

    expect(result.ICD_10_Nature_ER).toBeUndefined();
    expect(result.ICD_10_External_ER).toBe('V12.3');
  });

  test('should handle ICD-10 codes NOT starting with V, W, X, Y as nature of injury', () => {
    const fhirCondition: FhirCondition = {
      resourceType: 'Condition',
      id: 'cond123',
      code: {
        coding: [{
          system: 'http://hl7.org/fhir/sid/icd-10',
          code: 'S52.5',
          display: 'Fracture of lower end of radius'
        }]
      },
      subject: { reference: 'Patient/123' }
    };

    const result = mapCondition(fhirCondition);

    expect(result.ICD_10_Nature_ER).toBe('S52.5');
    expect(result.ICD_10_External_ER).toBeUndefined();
  });

  test('should handle multiple conditions with mixed codes', () => {
    const fhirCondition: FhirCondition = {
      resourceType: 'Condition',
      id: 'cond123',
      code: {
        coding: [
          {
            system: 'http://hl7.org/fhir/sid/icd-10',
            code: 'S52.5',  // Nature of injury - fracture
            display: 'Fracture of lower end of radius'
          },
          {
            system: 'http://hl7.org/fhir/sid/icd-10',
            code: 'Y92.01',  // External cause - street as place of occurrence
            display: 'Street as place of occurrence'
          },
          {
            system: 'http://hl7.org/fhir/sid/icd-10',
            code: 'S62.5',  // Nature of injury - fracture
            display: 'Fracture of thumb'
          }
        ]
      },
      subject: { reference: 'Patient/123' }
    };

    const result = mapCondition(fhirCondition);

    // Should handle multiple nature codes by taking the first one
    expect(result.ICD_10_Nature_ER).toBe('S52.5');
    // Should handle external cause codes
    expect(result.ICD_10_External_ER).toBe('Y92.01');
  });

  test('should handle condition with no coding', () => {
    const fhirCondition: FhirCondition = {
      resourceType: 'Condition',
      id: 'cond123',
      // No coding provided
      subject: { reference: 'Patient/123' }
    };

    const result = mapCondition(fhirCondition);

    expect(result.Diagnosis).toBeUndefined();
    expect(result.ICD_10_Nature_ER).toBeUndefined();
    expect(result.ICD_10_External_ER).toBeUndefined();
  });

  test('should handle condition with coding but no display', () => {
    const fhirCondition: FhirCondition = {
      resourceType: 'Condition',
      id: 'cond123',
      code: {
        coding: [{
          system: 'http://hl7.org/fhir/sid/icd-10',
          code: 'S52.5'
          // No display provided
        }]
      },
      subject: { reference: 'Patient/123' }
    };

    const result = mapCondition(fhirCondition);

    expect(result.Diagnosis).toBeUndefined(); // No display means no diagnosis text
    expect(result.ICD_10_Nature_ER).toBe('S52.5');
    expect(result.ICD_10_External_ER).toBeUndefined();
  });

  test('should handle condition with non-ICD10 coding system', () => {
    const fhirCondition: FhirCondition = {
      resourceType: 'Condition',
      id: 'cond123',
      code: {
        coding: [{
          system: 'http://snomed.info/sct',
          code: '123456',
          display: 'SNOMED condition'
        }]
      },
      subject: { reference: 'Patient/123' }
    };

    const result = mapCondition(fhirCondition);

    // Should still map the diagnosis text even if not ICD-10
    expect(result.Diagnosis).toBe('SNOMED condition');
    expect(result.ICD_10_Nature_ER).toBeUndefined();
    expect(result.ICD_10_External_ER).toBeUndefined();
  });

  test('should prioritize ICD-10 coding over other systems', () => {
    const fhirCondition: FhirCondition = {
      resourceType: 'Condition',
      id: 'cond123',
      code: {
        coding: [
          {
            system: 'http://snomed.info/sct',
            code: '123456',
            display: 'SNOMED condition'
          },
          {
            system: 'http://hl7.org/fhir/sid/icd-10',
            code: 'S52.5',
            display: 'Fracture of lower end of radius'
          }
        ]
      },
      subject: { reference: 'Patient/123' }
    };

    const result = mapCondition(fhirCondition);

    expect(result.Diagnosis).toBe('Fracture of lower end of radius');
    expect(result.ICD_10_Nature_ER).toBe('S52.5');
    expect(result.ICD_10_External_ER).toBeUndefined();
  });
});