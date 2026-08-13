import type { CanonicalField, CatalogRecord, ColumnMapping, NormalizedAttribute, ValidationIssue } from './types';

const round = (value: number) => Number(value.toFixed(3)).toString();
const compact = (value: string) => value.replace(/\s+/g, ' ').trim();
const normalizeBrand = (value: string) => compact(value).split(' ').map(word => word.length <= 3 && word === word.toUpperCase() ? word : `${word[0]?.toUpperCase() ?? ''}${word.slice(1).toLowerCase()}`).join(' ');

export function canonicalIdentity(brand: string, partNumber: string) {
  return `${brand.toLowerCase().replace(/[^a-z0-9]/g, '')}::${partNumber.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
}

export function normalizeMeasurement(field: CanonicalField, raw: string): NormalizedAttribute | null {
  const value = compact(raw);
  if (!value) return { raw, value: '' };
  if (!['weight', 'length', 'temperature', 'voltage'].includes(field)) return { raw, value };
  const numberMatch = value.replace(',', '.').match(/-?\d+(?:\.\d+)?/);
  if (!numberMatch) return null;
  const amount = Number(numberMatch[0]);
  const unit = value.toLowerCase().replace(/\s/g, '');

  if (field === 'weight') {
    if (/\bkg\b/i.test(value)) return { raw, value: `${round(amount)} kg`, unit: 'kg' };
    if (/\bg\b/i.test(value)) return { raw, value: `${round(amount / 1000)} kg`, unit: 'kg' };
    if (/\b(lb|lbs|pound|pounds)\b/i.test(value)) return { raw, value: `${round(amount * 0.453592)} kg`, unit: 'kg' };
    return null;
  }
  if (field === 'length') {
    if (/\bmm\b/i.test(value)) return { raw, value: `${round(amount)} mm`, unit: 'mm' };
    if (/\bcm\b/i.test(value)) return { raw, value: `${round(amount * 10)} mm`, unit: 'mm' };
    if (/\bm\b/i.test(value) && !/mm|cm/i.test(value)) return { raw, value: `${round(amount * 1000)} mm`, unit: 'mm' };
    if (/\b(in|inch|inches)\b|"/i.test(value)) return { raw, value: `${round(amount * 25.4)} mm`, unit: 'mm' };
    return null;
  }
  if (field === 'temperature') {
    if (/°?f\b/i.test(value)) return { raw, value: `${round((amount - 32) * 5 / 9)} °C`, unit: '°C' };
    if (/°?c\b/i.test(value)) return { raw, value: `${round(amount)} °C`, unit: '°C' };
    return null;
  }
  const kind = unit.includes('ac') ? 'AC' : unit.includes('dc') ? 'DC' : '';
  if (!/v|volt/i.test(value)) return null;
  return { raw, value: `${round(amount)} V${kind ? ` ${kind}` : ''}`, unit: kind ? `V ${kind}` : 'V' };
}

interface ValidationResult { records: CatalogRecord[]; issues: ValidationIssue[] }

export function validateRows(
  batchId: string,
  fileName: string,
  rows: Record<string, string>[],
  mappings: ColumnMapping[],
  existing: CatalogRecord[],
  now = new Date().toISOString(),
): ValidationResult {
  const sourceByField = Object.fromEntries(mappings.map(mapping => [mapping.canonicalField, mapping.sourceColumn])) as Partial<Record<CanonicalField, string>>;
  const identities = new Map<string, string[]>();
  const records: CatalogRecord[] = rows.map((row, index) => {
    const get = (field: CanonicalField) => compact(row[sourceByField[field] ?? ''] ?? '');
    const brand = normalizeBrand(get('brand'));
    const partNumber = get('part_number').toUpperCase();
    const id = `${batchId}-record-${index + 1}`;
    const attributes: Record<string, NormalizedAttribute> = {};
    (['weight', 'length', 'temperature', 'voltage'] as CanonicalField[]).forEach(field => {
      const raw = get(field);
      if (raw) attributes[field] = normalizeMeasurement(field, raw) ?? { raw, value: raw };
    });
    const identity = canonicalIdentity(brand, partNumber);
    identities.set(identity, [...(identities.get(identity) ?? []), id]);
    return {
      id,
      batchId,
      rawRowId: `${batchId}-row-${index + 1}`,
      rowNumber: index + 2,
      canonicalIdentity: identity,
      brand,
      partNumber,
      description: get('description'),
      category: get('category'),
      attributes,
      state: 'ready',
      sourceFile: fileName,
      createdAt: now,
      updatedAt: now,
    };
  });

  const issues: ValidationIssue[] = [];
  const add = (record: CatalogRecord, field: ValidationIssue['field'], ruleCode: ValidationIssue['ruleCode'], severity: ValidationIssue['severity'], message: string, rawValue: string, suggestion?: string) => {
    issues.push({ id: `${record.id}-${ruleCode}-${field}`, batchId, recordId: record.id, field, ruleCode, severity, message, rawValue, normalizedValue: field !== 'record' ? record.attributes[field]?.value : undefined, suggestion, resolution: 'open', createdAt: now });
  };

  records.forEach(record => {
    if (!record.brand) add(record, 'brand', 'missing_required', 'blocking', 'Brand is required.', '');
    if (!record.partNumber) add(record, 'part_number', 'missing_required', 'blocking', 'Part number is required.', '');
    else if (!/^[a-z0-9][a-z0-9._\-/ ]{1,63}$/i.test(record.partNumber)) add(record, 'part_number', 'malformed_part_number', 'blocking', 'Part number contains unsupported characters or is too short.', record.partNumber);
    (['weight', 'length', 'temperature', 'voltage'] as CanonicalField[]).forEach(field => {
      const attr = record.attributes[field];
      if (attr && !normalizeMeasurement(field, attr.raw)) add(record, field, 'unsupported_unit', 'blocking', `The ${field} unit is missing or unsupported.`, attr.raw);
      else if (attr && attr.raw !== attr.value) add(record, field, 'conflicting_value', 'warning', `${field[0].toUpperCase() + field.slice(1)} can be safely normalized.`, attr.raw, attr.value);
    });
    if ((identities.get(record.canonicalIdentity)?.length ?? 0) > 1 && record.brand && record.partNumber) add(record, 'record', 'duplicate_in_batch', 'blocking', 'This brand and part number appears more than once in the file.', `${record.brand} ${record.partNumber}`);
    if (existing.some(item => item.canonicalIdentity === record.canonicalIdentity && item.state !== 'excluded') && record.brand && record.partNumber) add(record, 'record', 'catalog_collision', 'blocking', 'This product already exists in the local catalog.', `${record.brand} ${record.partNumber}`);
  });

  for (const [identity, ids] of identities) {
    if (ids.length < 2 || identity === '::') continue;
    const group = records.filter(record => ids.includes(record.id));
    (['weight', 'length', 'temperature', 'voltage'] as CanonicalField[]).forEach(field => {
      const distinct = new Set(group.map(record => record.attributes[field]?.value).filter(Boolean));
      if (distinct.size > 1) group.forEach(record => add(record, field, 'conflicting_value', 'blocking', `Conflicting ${field} values were supplied for the same product.`, record.attributes[field]?.raw ?? ''));
    });
  }

  records.forEach(record => {
    if (issues.some(issue => issue.recordId === record.id && issue.severity === 'blocking')) record.state = 'needs_review';
  });
  return { records, issues };
}
