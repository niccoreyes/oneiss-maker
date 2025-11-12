import * as fs from 'fs';
import * as path from 'path';
import * as csv from 'csv-parser';
import { Readable } from 'stream';
import { ReferenceTableService } from './reference-table.service';
import configService from '../../config/config.service';

// Mock config service
jest.mock('../../config/config.service');
const mockConfigService = configService as jest.Mocked<typeof configService>;

// Mock fs module
jest.mock('fs', () => ({
  ...jest.requireActual('fs'),
  readdirSync: jest.fn(),
  createReadStream: jest.fn(),
}));

// Mock csv-parser
jest.mock('csv-parser');
const mockCsvParser = csv as jest.MockedFunction<typeof csv>;

describe('ReferenceTableService', () => {
  let referenceTableService: ReferenceTableService;
  const mockReferenceTablesPath = '/mock/tables/path';

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock config service to return a test path
    mockConfigService.getReferenceTablesPath.mockReturnValue(mockReferenceTablesPath);
    
    referenceTableService = new ReferenceTableService();
  });

  describe('initialize', () => {
    test('should load all CSV files from reference tables directory', async () => {
      // Mock fs.readdirSync to return CSV files
      (fs.readdirSync as jest.MockedFunction<typeof fs.readdirSync>).mockReturnValue([
        'gender.csv',
        'region.csv',
        'non-csv-file.txt'
      ]);
      
      // Mock createReadStream for gender.csv
      const mockReadStreamGender = new Readable({
        objectMode: true,
        read() {
          this.push({ 'male': 'M' });
          this.push({ 'female': 'F' });
          this.push(null); // end stream
        }
      });
      (fs.createReadStream as jest.MockedFunction<typeof fs.createReadStream>)
        .mockReturnValue(mockReadStreamGender);
      
      // Mock csv parser
      (csv as jest.MockedFunction<typeof csv>).mockReturnValue(mockReadStreamGender);
      
      await referenceTableService.initialize();
      
      // Verify gender table was loaded
      expect(referenceTableService.lookupCode('gender', 'male')).toBe('M');
      expect(referenceTableService.lookupCode('gender', 'female')).toBe('F');
      
      // Verify only CSV files were processed
      expect(fs.createReadStream).toHaveBeenCalledTimes(2); // gender.csv and region.csv
    });

    test('should handle errors during initialization', async () => {
      // Mock fs.readdirSync to throw an error
      (fs.readdirSync as jest.MockedFunction<typeof fs.readdirSync>).mockImplementation(() => {
        throw new Error('Directory read error');
      });
      
      await expect(referenceTableService.initialize()).rejects.toThrow('Failed to initialize reference table service: Directory read error');
    });
  });

  describe('lookupCode', () => {
    beforeEach(async () => {
      // Set up a mock table for testing
      (fs.readdirSync as jest.MockedFunction<typeof fs.readdirSync>).mockReturnValue(['test.csv']);
      
      const mockReadStream = new Readable({
        objectMode: true,
        read() {
          this.push({ 'key1': 'value1' });
          this.push({ 'key2': 'value2' });
          this.push(null); // end stream
        }
      });
      (fs.createReadStream as jest.MockedFunction<typeof fs.createReadStream>)
        .mockReturnValue(mockReadStream);
      (csv as jest.MockedFunction<typeof csv>).mockReturnValue(mockReadStream);
      
      await referenceTableService.initialize();
    });

    test('should return value for existing key', () => {
      expect(referenceTableService.lookupCode('test', 'key1')).toBe('value1');
      expect(referenceTableService.lookupCode('test', 'key2')).toBe('value2');
    });

    test('should return undefined for non-existent key', () => {
      expect(referenceTableService.lookupCode('test', 'nonexistent')).toBeUndefined();
    });

    test('should return undefined for non-existent table', () => {
      expect(referenceTableService.lookupCode('nonexistent', 'key1')).toBeUndefined();
    });
  });

  describe('specialized lookup methods', () => {
    beforeEach(async () => {
      // Set up mock tables for region, province, and city
      (fs.readdirSync as jest.MockedFunction<typeof fs.readdirSync>).mockReturnValue([
        'region.csv',
        'province.csv',
        'city.csv'
      ]);
      
      // Mock the stream for each table load
      const mockReadStream = new Readable({
        objectMode: true,
        read() {
          if ((fs.createReadStream as jest.Mock).mock.calls.length === 1) {
            // First call: region.csv
            this.push({ 'National Capital Region': 'NCR' });
          } else if ((fs.createReadStream as jest.Mock).mock.calls.length === 2) {
            // Second call: province.csv
            this.push({ 'Metro Manila': 'MM' });
          } else {
            // Third call: city.csv
            this.push({ 'Manila': 'MNL' });
          }
          this.push(null); // end stream
        }
      });
      (fs.createReadStream as jest.MockedFunction<typeof fs.createReadStream>)
        .mockReturnValueOnce(mockReadStream)
        .mockReturnValueOnce(mockReadStream)
        .mockReturnValueOnce(mockReadStream);
      (csv as jest.MockedFunction<typeof csv>).mockReturnValue(mockReadStream);
      
      await referenceTableService.initialize();
    });

    test('lookupRegionCode should return region code', () => {
      expect(referenceTableService.lookupRegionCode('National Capital Region')).toBe('NCR');
    });

    test('lookupProvinceCode should return province code', () => {
      expect(referenceTableService.lookupProvinceCode('Metro Manila')).toBe('MM');
    });

    test('lookupCityCode should return city code', () => {
      expect(referenceTableService.lookupCityCode('Manila')).toBe('MNL');
    });
  });

  describe('getYesNoValue', () => {
    test('should return "Y" for true', () => {
      expect(referenceTableService.getYesNoValue(true)).toBe('Y');
    });

    test('should return "N" for false', () => {
      expect(referenceTableService.getYesNoValue(false)).toBe('N');
    });
  });

  describe('utility methods', () => {
    beforeEach(async () => {
      // Set up mock tables
      (fs.readdirSync as jest.MockedFunction<typeof fs.readdirSync>).mockReturnValue(['test.csv']);
      
      const mockReadStream = new Readable({
        objectMode: true,
        read() {
          this.push({ 'key1': 'value1' });
          this.push({ 'key2': 'value2' });
          this.push(null); // end stream
        }
      });
      (fs.createReadStream as jest.MockedFunction<typeof fs.createReadStream>)
        .mockReturnValue(mockReadStream);
      (csv as jest.MockedFunction<typeof csv>).mockReturnValue(mockReadStream);
      
      await referenceTableService.initialize();
    });

    test('getTableNames should return table names', () => {
      const tableNames = referenceTableService.getTableNames();
      expect(tableNames).toContain('test');
    });

    test('getTable should return table data', () => {
      const tableData = referenceTableService.getTable('test');
      expect(tableData).toEqual({ 'key1': 'value1', 'key2': 'value2' });
    });

    test('reload should clear and reload tables', async () => {
      // First verify there is data
      expect(referenceTableService.lookupCode('test', 'key1')).toBe('value1');
      
      // Mock the reload process
      (fs.readdirSync as jest.MockedFunction<typeof fs.readdirSync>).mockReturnValue(['test.csv']);
      
      const mockReadStream = new Readable({
        objectMode: true,
        read() {
          this.push({ 'newkey': 'newvalue' });
          this.push(null); // end stream
        }
      });
      (fs.createReadStream as jest.MockedFunction<typeof fs.createReadStream>)
        .mockReturnValue(mockReadStream);
      (csv as jest.MockedFunction<typeof csv>).mockReturnValue(mockReadStream);
      
      await referenceTableService.reload();
      
      // Verify the old value is gone and new value is present
      expect(referenceTableService.lookupCode('test', 'key1')).toBeUndefined();
      expect(referenceTableService.lookupCode('test', 'newkey')).toBe('newvalue');
    });
  });
});