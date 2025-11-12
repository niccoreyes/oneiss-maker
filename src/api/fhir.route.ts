import { Router, Request, Response } from 'express';
import fhirClient from '../core/fhir/fhir-client';
import logger from '../utils/logger';

const router = Router();

// Search patients (task 3.2.1)
router.get('/patients', async (req: Request, res: Response) => {
  try {
    const params: Record<string, string | number | boolean> = {};
    
    // Map query parameters to FHIR search parameters
    if (req.query.name) params.name = req.query.name as string;
    if (req.query.family) params.family = req.query.family as string;
    if (req.query.given) params.given = req.query.given as string;
    if (req.query.identifier) params.identifier = req.query.identifier as string;
    if (req.query.birthdate) params.birthdate = req.query.birthdate as string;
    if (req.query.gender) params.gender = req.query.gender as string;
    if (req.query.address) params.address = req.query.address as string;
    if (req.query.city) params.city = req.query.city as string;
    if (req.query.state) params.state = req.query.state as string;
    if (req.query._count) params._count = parseInt(req.query._count as string, 10);
    if (req.query._page) params._page = parseInt(req.query._page as string, 10);
    
    const result = await fhirClient.searchPatients(params);
    res.json(result);
  } catch (error) {
    logger.error(`Error searching patients: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to search patients' });
  }
});

// Get patient details (task 3.2.2)
router.get('/patients/:id', async (req: Request, res: Response) => {
  try {
    const patient = await fhirClient.getPatient(req.params.id);
    res.json(patient);
  } catch (error) {
    logger.error(`Error getting patient: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to get patient' });
  }
});

// Search encounters (task 3.2.3)
router.get('/encounters', async (req: Request, res: Response) => {
  try {
    const params: Record<string, string | number | boolean> = {};
    
    // Map query parameters to FHIR search parameters
    if (req.query.patient) params.patient = req.query.patient as string;
    if (req.query.date) params.date = req.query.date as string;
    if (req.query.type) params.type = req.query.type as string;
    if (req.query.status) params.status = req.query.status as string;
    if (req.query._count) params._count = parseInt(req.query._count as string, 10);
    if (req.query._page) params._page = parseInt(req.query._page as string, 10);
    
    const result = await fhirClient.searchEncountersByDateRange(
      req.query.date as string || '',
      req.query.date as string || ''
    );
    res.json(result);
  } catch (error) {
    logger.error(`Error searching encounters: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to search encounters' });
  }
});

// Generic resource getter (task 3.2.4)
router.get('/resources/:type/:id', async (req: Request, res: Response) => {
  try {
    const { type, id } = req.params;
    const validTypes = ['Patient', 'Encounter', 'Condition', 'Observation', 'Location', 'Practitioner'];
    
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: `Invalid resource type: ${type}` });
    }
    
    let result;
    switch (type) {
      case 'Patient':
        result = await fhirClient.getPatient(id);
        break;
      case 'Encounter':
        result = await fhirClient.getEncounter(id);
        break;
      // Add other cases as needed
      default:
        return res.status(400).json({ error: `Resource type ${type} not implemented` });
    }
    
    res.json(result);
  } catch (error) {
    logger.error(`Error getting resource: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to get resource' });
  }
});

export default router;