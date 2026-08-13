import { describe, expect, it } from 'vitest';
import { normalizeMeasurement, validateRows } from './validation';
import type { ColumnMapping } from './types';

const mappings: ColumnMapping[] = [
  { sourceColumn: 'Manufacturer', canonicalField: 'brand' },
  { sourceColumn: 'MPN', canonicalField: 'part_number' },
  { sourceColumn: 'Mass', canonicalField: 'weight' },
  { sourceColumn: 'Length', canonicalField: 'length' },
  { sourceColumn: 'Temp', canonicalField: 'temperature' },
  { sourceColumn: 'Voltage', canonicalField: 'voltage' },
];

describe('industrial normalization', () => {
  it('converts supported measurements deterministically', () => {
    expect(normalizeMeasurement('weight', '2.2 lb')?.value).toBe('0.998 kg');
    expect(normalizeMeasurement('weight', '850 g')?.value).toBe('0.85 kg');
    expect(normalizeMeasurement('length', '4 in')?.value).toBe('101.6 mm');
    expect(normalizeMeasurement('temperature', '140 F')?.value).toBe('60 °C');
    expect(normalizeMeasurement('voltage', '24V dc')?.value).toBe('24 V DC');
    expect(normalizeMeasurement('weight', '12 stones')).toBeNull();
  });

  it('creates warnings for safe conversions and blocking issues for bad units', () => {
    const result = validateRows('batch-1', 'supplier.csv', [
      { Manufacturer: 'ACME MOTION', MPN: 'am-1', Mass: '850 g', Length: '4 parsecs', Temp: '140 F', Voltage: '24V DC' },
    ], mappings, []);
    expect(result.records[0].brand).toBe('Acme Motion');
    expect(result.records[0].partNumber).toBe('AM-1');
    expect(result.issues).toEqual(expect.arrayContaining([
      expect.objectContaining({ field: 'weight', severity: 'warning', suggestion: '0.85 kg' }),
      expect.objectContaining({ field: 'length', severity: 'blocking', ruleCode: 'unsupported_unit' }),
    ]));
    expect(result.records[0].state).toBe('needs_review');
  });

  it('detects duplicates and conflicting values for the same canonical identity', () => {
    const result = validateRows('batch-2', 'duplicate.csv', [
      { Manufacturer: 'Acme', MPN: 'A-1', Mass: '1 kg' },
      { Manufacturer: 'ACME', MPN: 'a-1', Mass: '2 kg' },
    ], mappings, []);
    expect(result.issues.filter(issue => issue.ruleCode === 'duplicate_in_batch')).toHaveLength(2);
    expect(result.issues.some(issue => issue.ruleCode === 'conflicting_value' && issue.severity === 'blocking')).toBe(true);
  });
});
