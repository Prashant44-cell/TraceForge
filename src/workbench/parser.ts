import Papa from 'papaparse';
import type { CanonicalField, ColumnMapping, ParsedSupplierFile } from './types';

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_ROWS = 10_000;

const HEADER_ALIASES: Record<CanonicalField, string[]> = {
  brand: ['brand', 'manufacturer', 'make', 'mfr'],
  part_number: ['partnumber', 'partno', 'model', 'modelnumber', 'mpn', 'sku'],
  description: ['description', 'shortdescription', 'productname', 'name', 'title'],
  category: ['category', 'productcategory', 'class', 'family'],
  weight: ['weight', 'mass', 'netweight'],
  length: ['length', 'productlength', 'overalllength'],
  temperature: ['temperature', 'operatingtemperature', 'temprange', 'temperaturef'],
  voltage: ['voltage', 'nominalvoltage', 'ratedvoltage'],
};

const cleanHeader = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

export function suggestMappings(headers: string[]): ColumnMapping[] {
  const used = new Set<CanonicalField>();
  return headers.flatMap(sourceColumn => {
    const normalized = cleanHeader(sourceColumn);
    const match = (Object.entries(HEADER_ALIASES) as [CanonicalField, string[]][])
      .find(([field, aliases]) => !used.has(field) && aliases.includes(normalized));
    if (!match) return [];
    used.add(match[0]);
    return [{ sourceColumn, canonicalField: match[0] }];
  });
}

export async function hashFile(file: File): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function normalizeRows(rows: Record<string, unknown>[]): Record<string, string>[] {
  return rows.map(row => Object.fromEntries(
    Object.entries(row).map(([key, value]) => [key, value == null ? '' : String(value).trim()]),
  ));
}

function validateShape(rows: Record<string, unknown>[]) {
  if (!rows.length) throw new Error('The file does not contain any product rows.');
  if (rows.length > MAX_ROWS) throw new Error(`The file contains more than ${MAX_ROWS.toLocaleString()} rows.`);
  if (rows.some(row => !row || Array.isArray(row) || typeof row !== 'object')) {
    throw new Error('JSON must contain an array of flat product objects.');
  }
  if (rows.some(row => Object.values(row).some(value => value !== null && typeof value === 'object'))) {
    throw new Error('Nested JSON values are not supported in this pilot.');
  }
}

export async function parseSupplierFile(file: File): Promise<ParsedSupplierFile> {
  if (file.size > MAX_FILE_SIZE) throw new Error('File is larger than the 10 MB limit.');
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (extension !== 'csv' && extension !== 'json') throw new Error('Choose a CSV or JSON file.');
  const fileHash = await hashFile(file);
  const text = (await file.text()).replace(/^\uFEFF/, '');

  if (extension === 'json') {
    let data: unknown;
    try { data = JSON.parse(text); } catch { throw new Error('The JSON file is malformed.'); }
    if (!Array.isArray(data)) throw new Error('JSON must be an array of product objects.');
    validateShape(data as Record<string, unknown>[]);
    const rows = normalizeRows(data as Record<string, unknown>[]);
    return { fileName: file.name, format: 'json', fileSize: file.size, fileHash, headers: Object.keys(rows[0]), rows, parseWarnings: [] };
  }

  const result = await new Promise<Papa.ParseResult<Record<string, unknown>>>((resolve, reject) => {
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      worker: true,
      complete: resolve,
      error: error => reject(new Error(error.message)),
    });
  });
  const rows = normalizeRows(result.data);
  validateShape(rows);
  const warnings = result.errors.map(error => `Row ${(error.row ?? 0) + 2}: ${error.message}`);
  return { fileName: file.name, format: 'csv', fileSize: file.size, fileHash, headers: result.meta.fields ?? Object.keys(rows[0]), rows, parseWarnings: warnings };
}

export function parseCsvText(text: string): Record<string, string>[] {
  const result = Papa.parse<Record<string, unknown>>(text.replace(/^\uFEFF/, ''), { header: true, skipEmptyLines: 'greedy' });
  return normalizeRows(result.data);
}
