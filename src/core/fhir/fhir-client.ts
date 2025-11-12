import axios, { AxiosInstance } from 'axios';
import configService from '../config/config.service';

export interface FhirPatient {
  resourceType: 'Patient';
  id: string;
  name?: Array<{
    use?: string;
    text?: string;
    family?: string;
    given?: string[];
  }>;
  gender?: 'male' | 'female' | 'other' | 'unknown';
  birthDate?: string;
  address?: Array<{
    use?: string;
    type?: string;
    text?: string;
    line?: string[];
    city?: string;
    district?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  }>;
  identifier?: Array<{
    use?: string;
    type?: {
      coding?: Array<{
        system?: string;
        code?: string;
        display?: string;
      }>;
    };
    value?: string;
  }>;
}

export interface FhirEncounter {
  resourceType: 'Encounter';
  id: string;
  status: string;
  class: {
    system?: string;
    code?: string;
    display?: string;
  };
  type?: Array<{
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  }>;
  subject?: {
    reference?: string;
    type?: string;
    display?: string;
  };
  period?: {
    start?: string;
    end?: string;
  };
}

export interface FhirCondition {
  resourceType: 'Condition';
  id: string;
  clinicalStatus?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  verificationStatus?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  category?: Array<{
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  }>;
  code?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  subject?: {
    reference?: string;
    type?: string;
    display?: string;
  };
  encounter?: {
    reference?: string;
    type?: string;
    display?: string;
  };
  onsetDateTime?: string;
}

export interface FhirObservation {
  resourceType: 'Observation';
  id: string;
  status: string;
  category?: Array<{
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  }>;
  code?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  subject?: {
    reference?: string;
    type?: string;
    display?: string;
  };
  encounter?: {
    reference?: string;
    type?: string;
    display?: string;
  };
  effectiveDateTime?: string;
  valueString?: string;
  valueCodeableConcept?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
}

export interface FhirResourceBundle {
  resourceType: 'Bundle';
  id?: string;
  type?: string;
  total?: number;
  entry?: Array<{
    fullUrl?: string;
    resource?: any;
  }>;
}

export class FhirClient {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor() {
    this.baseUrl = configService.getFhirBaseUrl();
    this.client = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...(configService.getFhirApiKey() && { 'Authorization': `Bearer ${configService.getFhirApiKey()}` })
      },
      timeout: 30000, // 30 seconds timeout
    });
  }

  /**
   * Get a Patient resource by ID (task 2.2.2)
   */
  async getPatient(id: string): Promise<FhirPatient> {
    try {
      const response = await this.client.get(`/Patient/${id}`);
      return response.data as FhirPatient;
    } catch (error) {
      throw new Error(`Failed to fetch patient ${id}: ${(error as Error).message}`);
    }
  }

  /**
   * Search for patients with parameters (task 2.2.3)
   */
  async searchPatients(params: Record<string, string | number | boolean> = {}): Promise<FhirResourceBundle> {
    try {
      const response = await this.client.get('/Patient', { params });
      return response.data as FhirResourceBundle;
    } catch (error) {
      throw new Error(`Failed to search patients: ${(error as Error).message}`);
    }
  }

  /**
   * Get an Encounter resource by ID (task 2.2.4)
   */
  async getEncounter(id: string): Promise<FhirEncounter> {
    try {
      const response = await this.client.get(`/Encounter/${id}`);
      return response.data as FhirEncounter;
    } catch (error) {
      throw new Error(`Failed to fetch encounter ${id}: ${(error as Error).message}`);
    }
  }

  /**
   * Search for encounters by date range (task 2.2.5)
   */
  async searchEncountersByDateRange(start: string, end: string): Promise<FhirResourceBundle> {
    try {
      const params = {
        date: `${start},${end}`, // FHIR date range format
      };
      const response = await this.client.get('/Encounter', { params });
      return response.data as FhirResourceBundle;
    } catch (error) {
      throw new Error(`Failed to search encounters by date range: ${(error as Error).message}`);
    }
  }

  /**
   * Get conditions for a patient (task 2.2.6)
   */
  async getConditions(patientId: string, status?: string): Promise<FhirResourceBundle> {
    try {
      const params: Record<string, string> = {
        patient: patientId,
      };
      if (status) {
        params.clinicalStatus = status;
      }
      const response = await this.client.get('/Condition', { params });
      return response.data as FhirResourceBundle;
    } catch (error) {
      throw new Error(`Failed to fetch conditions for patient ${patientId}: ${(error as Error).message}`);
    }
  }

  /**
   * Get observations for a patient (task 2.2.7)
   */
  async getObservations(patientId: string, codes?: string[]): Promise<FhirResourceBundle> {
    try {
      const params: Record<string, string> = {
        patient: patientId,
      };
      if (codes && codes.length > 0) {
        params.code = codes.join(',');
      }
      const response = await this.client.get('/Observation', { params });
      return response.data as FhirResourceBundle;
    } catch (error) {
      throw new Error(`Failed to fetch observations for patient ${patientId}: ${(error as Error).message}`);
    }
  }

  /**
   * Get multiple resources by their IDs in a bundle (task 2.2.8)
   */
  async getResourceBundle(resourceIds: string[]): Promise<FhirResourceBundle> {
    try {
      // Construct a FHIR search to get multiple resources
      const bundleRequest = {
        resourceType: 'Bundle',
        type: 'batch',
        entry: resourceIds.map(id => {
          const [type, resourceId] = id.split('/');
          return {
            request: {
              method: 'GET',
              url: `/${type}/${resourceId}`,
            },
          };
        }),
      };

      const response = await this.client.post('/$batch', bundleRequest);
      return response.data as FhirResourceBundle;
    } catch (error) {
      throw new Error(`Failed to fetch resource bundle: ${(error as Error).message}`);
    }
  }
}

export default new FhirClient();

// Export the client instance so it can be used directly in API routes
export { FhirClient };