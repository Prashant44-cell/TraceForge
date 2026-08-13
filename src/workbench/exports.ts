import Papa from 'papaparse';
import type { AuditEvent, CatalogRecord, ValidationIssue } from './types';

function download(content: string, fileName: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = fileName; anchor.click();
  URL.revokeObjectURL(url);
}

export function flattenRecord(record: CatalogRecord) {
  return {
    brand: record.brand,
    part_number: record.partNumber,
    description: record.description,
    category: record.category,
    weight_kg: record.attributes.weight?.value.replace(' kg', '') ?? '',
    length_mm: record.attributes.length?.value.replace(' mm', '') ?? '',
    temperature_c: record.attributes.temperature?.value.replace(' °C', '') ?? '',
    voltage: record.attributes.voltage?.value ?? '',
    source_file: record.sourceFile,
    source_row: record.rowNumber,
    published_at: record.publishedAt ?? '',
  };
}

export function exportCatalogCsv(records: CatalogRecord[]) {
  download(Papa.unparse(records.filter(r => r.state === 'published').map(flattenRecord)), 'traceforge-canonical-catalog.csv', 'text/csv;charset=utf-8');
}

export function exportCatalogJson(records: CatalogRecord[]) {
  download(JSON.stringify(records.filter(r => r.state === 'published').map(flattenRecord), null, 2), 'traceforge-canonical-catalog.json', 'application/json');
}

export function exportAuditCsv(issues: ValidationIssue[], audits: AuditEvent[]) {
  const rows = audits.map(audit => ({ timestamp: audit.timestamp, batch_id: audit.batchId, record_id: audit.recordId ?? '', issue_id: audit.issueId ?? '', action: audit.action, field: audit.field ?? '', before: audit.beforeValue ?? '', after: audit.afterValue ?? '', actor: audit.actor }));
  const unresolved = issues.filter(i => i.resolution === 'open').map(issue => ({ timestamp: issue.createdAt, batch_id: issue.batchId, record_id: issue.recordId, issue_id: issue.id, action: 'unresolved_issue', field: issue.field, before: issue.rawValue, after: '', actor: 'Validation engine' }));
  download(Papa.unparse([...rows, ...unresolved]), 'traceforge-validation-audit.csv', 'text/csv;charset=utf-8');
}

export const SAMPLE_CSV = `Manufacturer,Part Number,Description,Category,Net Weight,Overall Length,Operating Temperature,Rated Voltage\nAcme Motion,AM-100,DC gear motor,Electric motors,2.2 lb,4 in,140 F,24V DC\nAcme Motion,AM-101,Compact AC motor,Electric motors,850 g,120 mm,60 C,230V AC\nNorthstar Controls,NS-24-PS,DIN rail power supply,Power supplies,0.45 kg,125 mm,50 C,24V DC`;
export const SAMPLE_JSON = JSON.stringify([
  { manufacturer: 'Acme Motion', model: 'AM-100', description: 'DC gear motor', category: 'Electric motors', mass: '2.2 lb', overall_length: '4 in', operating_temperature: '140 F', nominal_voltage: '24V DC' },
  { manufacturer: 'Northstar Controls', model: 'NS-24-PS', description: 'DIN rail power supply', category: 'Power supplies', mass: '450 g', overall_length: '125 mm', operating_temperature: '50 C', nominal_voltage: '24V DC' },
], null, 2);

export function downloadSample(format: 'csv' | 'json') {
  download(format === 'csv' ? SAMPLE_CSV : SAMPLE_JSON, `traceforge-sample.${format}`, format === 'csv' ? 'text/csv' : 'application/json');
}
