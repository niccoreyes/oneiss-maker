import axios from 'axios';
import { FhirClient, FhirPatient, FhirEncounter, FhirCondition, FhirObservation, FhirResourceBundle } from './fhir-client';
import configService from '../config/config.service';

// Mock config service to return test values
jest.mock('../config/config.service');
const mockConfigService = configService as jest.Mocked<typeof configService>;

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('FhirClient', () => {
  let fhirClient: FhirClient;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Mock config service methods
    mockConfigService.getFhirBaseUrl.mockReturnValue('http://test-fhir.com');
    mockConfigService.getFhirApiKey.mockReturnValue('test-key');
    
    fhirClient = new FhirClient();
  });

  describe('getPatient', () => {
    test('should fetch patient by ID', async () => {
      const mockPatient: FhirPatient = {
        resourceType: 'Patient',
        id: 'test-patient-1',
        name: [{
          use: 'official',
          family: 'Doe',
          given: ['John']
        }],
        gender: 'male',
        birthDate: '1990-01-01'
      };

      mockedAxios.create.mockReturnValue(mockedAxios as any);
      mockedAxios.get.mockResolvedValue({ data: mockPatient });

      const patient = await fhirClient.getPatient('test-patient-1');

      expect(mockedAxios.get).toHaveBeenCalledWith('/Patient/test-patient-1');
      expect(patient).toEqual(mockPatient);
    });

    test('should throw error when patient fetch fails', async () => {
      mockedAxios.create.mockReturnValue(mockedAxios as any);
      mockedAxios.get.mockRejectedValue(new Error('Network error'));

      await expect(fhirClient.getPatient('invalid-id')).rejects.toThrow('Failed to fetch patient invalid-id: Network error');
    });
  });

  describe('searchPatients', () => {
    test('should search patients with parameters', async () => {
      const mockBundle: FhirResourceBundle = {
        resourceType: 'Bundle',
        type: 'searchset',
        total: 1,
        entry: [{
          resource: {
            resourceType: 'Patient',
            id: 'test-patient-2',
            name: [{
              use: 'official',
              family: 'Smith',
              given: ['Jane']
            }]
          }
        }]
      };

      mockedAxios.create.mockReturnValue(mockedAxios as any);
      mockedAxios.get.mockResolvedValue({ data: mockBundle });

      const bundle = await fhirClient.searchPatients({ name: 'Smith', gender: 'female' });

      expect(mockedAxios.get).toHaveBeenCalledWith('/Patient', {
        params: { name: 'Smith', gender: 'female' }
      });
      expect(bundle).toEqual(mockBundle);
    });

    test('should throw error when patient search fails', async () => {
      mockedAxios.create.mockReturnValue(mockedAxios as any);
      mockedAxios.get.mockRejectedValue(new Error('Search failed'));

      await expect(fhirClient.searchPatients({ name: 'Doe' })).rejects.toThrow('Failed to search patients: Search failed');
    });
  });

  describe('getEncounter', () => {
    test('should fetch encounter by ID', async () => {
      const mockEncounter: FhirEncounter = {
        resourceType: 'Encounter',
        id: 'test-encounter-1',
        status: 'finished',
        class: {
          code: 'AMB',
          display: 'ambulatory'
        },
        subject: {
          reference: 'Patient/test-patient-1'
        }
      };

      mockedAxios.create.mockReturnValue(mockedAxios as any);
      mockedAxios.get.mockResolvedValue({ data: mockEncounter });

      const encounter = await fhirClient.getEncounter('test-encounter-1');

      expect(mockedAxios.get).toHaveBeenCalledWith('/Encounter/test-encounter-1');
      expect(encounter).toEqual(mockEncounter);
    });
  });

  describe('searchEncountersByDateRange', () => {
    test('should search encounters by date range', async () => {
      const mockBundle: FhirResourceBundle = {
        resourceType: 'Bundle',
        type: 'searchset',
        total: 1,
        entry: [{
          resource: {
            resourceType: 'Encounter',
            id: 'test-encounter-2'
          }
        }]
      };

      mockedAxios.create.mockReturnValue(mockedAxios as any);
      mockedAxios.get.mockResolvedValue({ data: mockBundle });

      const bundle = await fhirClient.searchEncountersByDateRange('2023-01-01', '2023-01-31');

      expect(mockedAxios.get).toHaveBeenCalledWith('/Encounter', {
        params: { date: '2023-01-01,2023-01-31' }
      });
      expect(bundle).toEqual(mockBundle);
    });
  });

  describe('getConditions', () => {
    test('should fetch conditions for a patient', async () => {
      const mockBundle: FhirResourceBundle = {
        resourceType: 'Bundle',
        type: 'searchset',
        total: 1,
        entry: [{
          resource: {
            resourceType: 'Condition',
            id: 'test-condition-1',
            patient: { reference: 'Patient/test-patient-1' }
          }
        }]
      };

      mockedAxios.create.mockReturnValue(mockedAxios as any);
      mockedAxios.get.mockResolvedValue({ data: mockBundle });

      const bundle = await fhirClient.getConditions('test-patient-1', 'active');

      expect(mockedAxios.get).toHaveBeenCalledWith('/Condition', {
        params: { patient: 'test-patient-1', clinicalStatus: 'active' }
      });
      expect(bundle).toEqual(mockBundle);
    });
  });

  describe('getObservations', () => {
    test('should fetch observations for a patient', async () => {
      const mockBundle: FhirResourceBundle = {
        resourceType: 'Bundle',
        type: 'searchset',
        total: 1,
        entry: [{
          resource: {
            resourceType: 'Observation',
            id: 'test-observation-1',
            status: 'final',
            subject: { reference: 'Patient/test-patient-1' }
          }
        }]
      };

      mockedAxios.create.mockReturnValue(mockedAxios as any);
      mockedAxios.get.mockResolvedValue({ data: mockBundle });

      const bundle = await fhirClient.getObservations('test-patient-1', ['code1', 'code2']);

      expect(mockedAxios.get).toHaveBeenCalledWith('/Observation', {
        params: { patient: 'test-patient-1', code: 'code1,code2' }
      });
      expect(bundle).toEqual(mockBundle);
    });
  });

  describe('getResourceBundle', () => {
    test('should fetch a bundle of resources', async () => {
      const mockBundle: FhirResourceBundle = {
        resourceType: 'Bundle',
        type: 'batch-response',
        entry: []
      };

      mockedAxios.create.mockReturnValue(mockedAxios as any);
      mockedAxios.post.mockResolvedValue({ data: mockBundle });

      const bundle = await fhirClient.getResourceBundle(['Patient/1', 'Encounter/1']);

      expect(mockedAxios.post).toHaveBeenCalledWith('/$batch', {
        resourceType: 'Bundle',
        type: 'batch',
        entry: [
          {
            request: {
              method: 'GET',
              url: '/Patient/1',
            },
          },
          {
            request: {
              method: 'GET',
              url: '/Encounter/1',
            },
          }
        ],
      });
      expect(bundle).toEqual(mockBundle);
    });
  });
});