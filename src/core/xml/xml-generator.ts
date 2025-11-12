import { OneissParams } from './mapping/patient-mapper';

export class XmlGenerator {
  /**
   * Generate XML for ONEISS SOAP envelope with pushInjuryData (task 2.5.1-2.5.5)
   */
  generateSoapEnvelope(oneissParams: OneissParams): string {
    // Start the SOAP envelope
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" ';
    xml += 'xmlns:oneiss="http://oneiss.doh.gov.ph/">\n';
    xml += '  <soap:Header/>\n';
    xml += '  <soap:Body>\n';
    xml += '    <oneiss:pushInjuryData>\n';

    // Add all the parameters as XML elements
    for (const [key, value] of Object.entries(oneissParams)) {
      if (value !== undefined && value !== null) {
        xml += `      <${key}>${this.escapeXml(value.toString())}</${key}>\n`;
      }
    }

    // Close the SOAP envelope
    xml += '    </oneiss:pushInjuryData>\n';
    xml += '  </soap:Body>\n';
    xml += '</soap:Envelope>';

    return xml;
  }

  /**
   * Escape XML special characters (task 2.5.4)
   */
  private escapeXml(unsafe: string): string {
    return unsafe.replace(/[<>&'"]/g, (c) => {
      switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&apos;';
        case '"': return '&quot;';
        default: return c;
      }
    });
  }

  /**
   * Validate parameters before generating XML (utility method)
   */
  validateParamsForXml(oneissParams: OneissParams): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check for required fields based on ONEISS requirements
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

    for (const field of requiredFields) {
      if (!oneissParams[field]) {
        errors.push(`Missing required field: ${field}`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default new XmlGenerator();