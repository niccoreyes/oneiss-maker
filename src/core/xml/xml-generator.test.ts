import { XmlGenerator } from './xml-generator';
import { OneissParams } from './patient-mapper';

describe('XmlGenerator', () => {
  let xmlGenerator: XmlGenerator;

  beforeEach(() => {
    xmlGenerator = new XmlGenerator();
  });

  test('should generate SOAP envelope with provided parameters', () => {
    const params: OneissParams = {
      Facility_Code: 'FAC001',
      Patient_Last_Name: 'Doe',
      Patient_First_Name: 'John',
      Patient_Sex: 'M',
      Patient_Birthdate: '1990-01-01',
      Patient_Age: '30',
      Patient_Region_Code: 'NCR',
      Patient_Province_Code: 'MM',
      Patient_City_Code: 'MNL',
      Injury_Date: '2023-01-15',
      Diagnosis: 'Fracture'
    };

    const xml = xmlGenerator.generateSoapEnvelope(params);

    expect(xml).toContain('<Facility_Code>FAC001</Facility_Code>');
    expect(xml).toContain('<Patient_Last_Name>Doe</Patient_Last_Name>');
    expect(xml).toContain('<Patient_First_Name>John</Patient_First_Name>');
    expect(xml).toContain('<Patient_Sex>M</Patient_Sex>');
    expect(xml).toContain('<Patient_Birthdate>1990-01-01</Patient_Birthdate>');
    expect(xml).toContain('<Patient_Age>30</Patient_Age>');
    expect(xml).toContain('<Patient_Region_Code>NCR</Patient_Region_Code>');
    expect(xml).toContain('<Patient_Province_Code>MM</Patient_Province_Code>');
    expect(xml).toContain('<Patient_City_Code>MNL</Patient_City_Code>');
    expect(xml).toContain('<Injury_Date>2023-01-15</Injury_Date>');
    expect(xml).toContain('<Diagnosis>Fracture</Diagnosis>');
    
    // Verify SOAP envelope structure
    expect(xml).toContain('<soap:Envelope');
    expect(xml).toContain('<soap:Header/>');
    expect(xml).toContain('<soap:Body>');
    expect(xml).toContain('<oneiss:pushInjuryData>');
    expect(xml).toContain('</oneiss:pushInjuryData>');
    expect(xml).toContain('</soap:Body>');
    expect(xml).toContain('</soap:Envelope>');
  });

  test('should escape XML special characters properly', () => {
    const params: OneissParams = {
      Patient_First_Name: 'John <O\'Connor>',
      Diagnosis: 'Fracture & Sprain',
      Patient_City_Code: 'M&M\'s City'
    };

    const xml = xmlGenerator.generateSoapEnvelope(params);

    // Check that special characters are properly escaped
    expect(xml).toContain('<Patient_First_Name>John &lt;O&apos;Connor&gt;</Patient_First_Name>');
    expect(xml).toContain('<Diagnosis>Fracture &amp; Sprain</Diagnosis>');
    expect(xml).toContain('<Patient_City_Code>M&amp;M&apos;s City</Patient_City_Code>');
  });

  test('should skip undefined and null values', () => {
    const params: OneissParams = {
      Facility_Code: 'FAC001',
      Patient_Last_Name: 'Doe',
      Patient_First_Name: undefined,
      Patient_Sex: null as any,  // Testing null case
      Patient_Birthdate: '1990-01-01'
    };

    const xml = xmlGenerator.generateSoapEnvelope(params);

    expect(xml).toContain('<Facility_Code>FAC001</Facility_Code>');
    expect(xml).toContain('<Patient_Last_Name>Doe</Patient_Last_Name>');
    expect(xml).toContain('<Patient_Birthdate>1990-01-01</Patient_Birthdate>');
    
    // Should not contain the undefined/empty fields
    expect(xml).not.toContain('<Patient_First_Name>');
    expect(xml).not.toContain('<Patient_Sex>');
  });

  test('should validate required parameters correctly', () => {
    const validParams: OneissParams = {
      Facility_Code: 'FAC001',
      Patient_Last_Name: 'Doe',
      Patient_First_Name: 'John',
      Patient_Sex: 'M',
      Patient_Birthdate: '1990-01-01',
      Patient_Age: '30',
      Patient_Region_Code: 'NCR',
      Patient_Province_Code: 'MM',
      Patient_City_Code: 'MNL',
      Injury_Date: '2023-01-15',
      Diagnosis: 'Fracture'
    };

    const result = xmlGenerator.validateParamsForXml(validParams);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);

    // Test with missing required fields
    const invalidParams: OneissParams = {
      Facility_Code: 'FAC001',
      Patient_Last_Name: 'Doe'
      // Missing other 10 required fields
    };

    const invalidResult = xmlGenerator.validateParamsForXml(invalidParams);
    expect(invalidResult.isValid).toBe(false);
    expect(invalidResult.errors).toHaveLength(10); // Should have 10 missing required fields

    // Verify that all required fields are mentioned in the errors
    const requiredFields = [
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
    
    for (const field of requiredFields) {
      expect(invalidResult.errors).toContain(`Missing required field: ${field}`);
    }
  });

  test('should handle empty strings as missing values', () => {
    const params: OneissParams = {
      Facility_Code: 'FAC001',
      Patient_Last_Name: 'Doe',
      Patient_First_Name: 'John',
      Patient_Sex: 'M',
      Patient_Birthdate: '1990-01-01',
      Patient_Age: '30',
      Patient_Region_Code: 'NCR',
      Patient_Province_Code: 'MM',
      Patient_City_Code: 'MNL',
      Injury_Date: '2023-01-15',
      Diagnosis: ''  // Empty string should be treated as missing
    };

    // The validation should consider empty strings as missing values
    const result = xmlGenerator.validateParamsForXml(params);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Missing required field: Diagnosis');
  });

  test('should generate XML with all available parameters', () => {
    const params: OneissParams = {
      Facility_Code: 'FAC001',
      Patient_Last_Name: 'Doe',
      Patient_First_Name: 'John',
      Patient_Middle_Name: 'Henry',
      Patient_Sex: 'M',
      Patient_Birthdate: '1990-01-01',
      Patient_Age: '30',
      Patient_Region_Code: 'NCR',
      Patient_Province_Code: 'MM',
      Patient_City_Code: 'MNL',
      Injury_Date: '2023-01-15',
      Diagnosis: 'Fracture',
      noi_fracture: 'Y',
      ext_fall: 'Y',
      inj_intent_code: '1',
      safe_helmet: 'N',
      risk_alcliq: 'Y'
    };

    const xml = xmlGenerator.generateSoapEnvelope(params);

    // Verify that all parameters are included in the XML
    expect(xml).toContain('<Facility_Code>FAC001</Facility_Code>');
    expect(xml).toContain('<Patient_Last_Name>Doe</Patient_Last_Name>');
    expect(xml).toContain('<Patient_First_Name>John</Patient_First_Name>');
    expect(xml).toContain('<Patient_Middle_Name>Henry</Patient_Middle_Name>');
    expect(xml).toContain('<Patient_Sex>M</Patient_Sex>');
    expect(xml).toContain('<Patient_Birthdate>1990-01-01</Patient_Birthdate>');
    expect(xml).toContain('<Patient_Age>30</Patient_Age>');
    expect(xml).toContain('<Patient_Region_Code>NCR</Patient_Region_Code>');
    expect(xml).toContain('<Patient_Province_Code>MM</Patient_Province_Code>');
    expect(xml).toContain('<Patient_City_Code>MNL</Patient_City_Code>');
    expect(xml).toContain('<Injury_Date>2023-01-15</Injury_Date>');
    expect(xml).toContain('<Diagnosis>Fracture</Diagnosis>');
    expect(xml).toContain('<noi_fracture>Y</noi_fracture>');
    expect(xml).toContain('<ext_fall>Y</ext_fall>');
    expect(xml).toContain('<inj_intent_code>1</inj_intent_code>');
    expect(xml).toContain('<safe_helmet>N</safe_helmet>');
    expect(xml).toContain('<risk_alcliq>Y</risk_alcliq>');
  });
});