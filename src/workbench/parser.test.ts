import { describe, expect, it } from 'vitest';
import { parseCsvText, suggestMappings } from './parser';

describe('supplier parsing', () => {
  it('handles BOM, quoted commas, multiline values, and empty rows', () => {
    const rows = parseCsvText('\uFEFFManufacturer,Part Number,Description\r\nAcme,AM-1,"Motor, compact"\r\nNorthstar,NS-2,"Two-line\ndescription"\r\n,,\r\n');
    expect(rows).toHaveLength(2);
    expect(rows[0].Description).toBe('Motor, compact');
    expect(rows[1].Description).toBe('Two-line\ndescription');
  });

  it('suggests unique canonical mappings from supplier aliases', () => {
    expect(suggestMappings(['Manufacturer', 'MPN', 'Net Weight', 'Notes'])).toEqual([
      { sourceColumn: 'Manufacturer', canonicalField: 'brand' },
      { sourceColumn: 'MPN', canonicalField: 'part_number' },
      { sourceColumn: 'Net Weight', canonicalField: 'weight' },
    ]);
  });
});
