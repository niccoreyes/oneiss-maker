import { Router, Request, Response } from 'express';
import referenceTableService from '../core/reference-tables/reference-table.service';
import logger from '../utils/logger';
import * as fs from 'fs';
import * as path from 'path';

const router = Router();

// List available reference tables (task 3.4.1)
router.get('/', (req: Request, res: Response) => {
  try {
    const tableNames = referenceTableService.getTableNames();
    res.json({ tables: tableNames });
  } catch (error) {
    logger.error(`Error listing reference tables: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to list reference tables' });
  }
});

// Get table contents (task 3.4.2)
router.get('/:name', (req: Request, res: Response) => {
  try {
    const tableName = req.params.name;
    const tableData = referenceTableService.getTable(tableName);
    
    if (!tableData) {
      return res.status(404).json({ error: `Reference table '${tableName}' not found` });
    }
    
    res.json({ name: tableName, data: tableData });
  } catch (error) {
    logger.error(`Error getting reference table: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to get reference table' });
  }
});

// Upload new CSV (task 3.4.3)
// Note: This route assumes the use of a file upload middleware like multer
// that populates req.file with the uploaded file information
router.post('/:name/upload', async (req: Request, res: Response) => {
  try {
    // This is a placeholder - in a real implementation, you'd use multer or similar
    // to handle file uploads and req.file would contain the uploaded file
    // For now, we'll return an error to indicate this needs implementation
    
    res.status(501).json({ error: 'File upload not implemented - requires middleware like multer' });
  } catch (error) {
    logger.error(`Error uploading CSV: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to upload CSV' });
  }
});

// Search table (task 3.4.5)
router.get('/:name/search', (req: Request, res: Response) => {
  try {
    const tableName = req.params.name;
    const query = req.query.q as string;
    
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }
    
    const tableData = referenceTableService.getTable(tableName);
    if (!tableData) {
      return res.status(404).json({ error: `Reference table '${tableName}' not found` });
    }
    
    // Simple search - return entries that contain the query string
    const results: { [key: string]: string } = {};
    for (const [key, value] of Object.entries(tableData)) {
      if (key.toLowerCase().includes(query.toLowerCase()) || 
          value.toLowerCase().includes(query.toLowerCase())) {
        results[key] = value;
      }
    }
    
    res.json({ results, query, table: tableName });
  } catch (error) {
    logger.error(`Error searching reference table: ${(error as Error).message}`);
    res.status(500).json({ error: 'Failed to search reference table' });
  }
});

export default router;