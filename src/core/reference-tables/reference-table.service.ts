import * as fs from 'fs';
import * as path from 'path';
import csv from 'csv-parser';
import configService from '../../config/config.service';

// Interface for reference table data
export interface ReferenceTableData {
  [key: string]: string;
}

export class ReferenceTableService {
  private tables: Map<string, ReferenceTableData> = new Map();
  private referenceTablesPath: string;

  constructor() {
    this.referenceTablesPath = configService.getReferenceTablesPath();
  }

  /**
   * Initialize the service by loading all CSV files from the reference tables directory (task 2.3.2-2.3.3)
   */
  async initialize(): Promise<void> {
    try {
      const files = fs.readdirSync(this.referenceTablesPath);
      
      for (const file of files) {
        if (file.endsWith('.csv')) {
          const tableName = path.basename(file, '.csv');
          await this.loadTable(tableName, path.join(this.referenceTablesPath, file));
        }
      }
    } catch (error) {
      throw new Error(`Failed to initialize reference table service: ${(error as Error).message}`);
    }
  }

  /**
   * Load a CSV file into memory (task 2.3.2)
   */
  private async loadTable(tableName: string, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const table: ReferenceTableData = {};
      
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (row) => {
          // Assuming the first column is the key and the second is the value
          // This can be customized based on actual CSV format
          const key = Object.keys(row)[0];
          if (key) {
            table[row[key]] = row[Object.keys(row)[1]] || '';
          }
        })
        .on('end', () => {
          this.tables.set(tableName, table);
          resolve();
        })
        .on('error', (error) => {
          reject(error);
        });
    });
  }

  /**
   * Look up a value in a specific reference table (task 2.3.8)
   */
  lookupCode(table: string, value: string): string | undefined {
    const tableData = this.tables.get(table);
    if (!tableData) {
      console.warn(`Reference table '${table}' not found`);
      return undefined;
    }
    return tableData[value];
  }

  /**
   * Look up a region code by name (task 2.3.5)
   */
  lookupRegionCode(name: string): string | undefined {
    return this.lookupCode('region', name);
  }

  /**
   * Look up a province code by name (task 2.3.6)
   */
  lookupProvinceCode(name: string): string | undefined {
    return this.lookupCode('province', name);
  }

  /**
   * Look up a city code by name (task 2.3.7)
   */
  lookupCityCode(name: string): string | undefined {
    return this.lookupCode('city', name);
  }

  /**
   * Helper method for converting boolean to Yes/No value (task 2.3.9)
   */
  getYesNoValue(condition: boolean): string {
    return condition ? 'Y' : 'N';
  }

  /**
   * Get all available reference table names (utility method)
   */
  getTableNames(): string[] {
    return Array.from(this.tables.keys());
  }

  /**
   * Get all data for a specific reference table (utility method)
   */
  getTable(tableName: string): ReferenceTableData | undefined {
    return this.tables.get(tableName);
  }

  /**
   * Refresh/reload all reference tables (utility method for development)
   */
  async reload(): Promise<void> {
    this.tables.clear();
    await this.initialize();
  }
}

export default new ReferenceTableService();