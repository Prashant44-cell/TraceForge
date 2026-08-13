export type CanonicalField =
  | 'brand'
  | 'part_number'
  | 'description'
  | 'category'
  | 'weight'
  | 'length'
  | 'temperature'
  | 'voltage';

export type BatchStatus = 'draft' | 'mapping' | 'validating' | 'needs_review' | 'ready' | 'published' | 'failed';
export type IssueSeverity = 'blocking' | 'warning';
export type IssueResolution = 'open' | 'resolved' | 'ignored';

export interface ColumnMapping {
  sourceColumn: string;
  canonicalField: CanonicalField;
}

export interface ImportBatch {
  id: string;
  fileName: string;
  format: 'csv' | 'json';
  fileHash: string;
  fileSize: number;
  mappings: ColumnMapping[];
  status: BatchStatus;
  totalRows: number;
  readyCount: number;
  issueCount: number;
  blockingCount: number;
  publishedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RawSupplierRow {
  id: string;
  batchId: string;
  rowNumber: number;
  values: Record<string, string>;
  importedAt: string;
}

export interface NormalizedAttribute {
  raw: string;
  value: string;
  unit?: string;
}

export type RecordState = 'needs_review' | 'ready' | 'published' | 'excluded';

export interface CatalogRecord {
  id: string;
  batchId: string;
  rawRowId: string;
  rowNumber: number;
  canonicalIdentity: string;
  brand: string;
  partNumber: string;
  description: string;
  category: string;
  attributes: Record<string, NormalizedAttribute>;
  state: RecordState;
  sourceFile: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export type ValidationRuleCode =
  | 'missing_required'
  | 'malformed_part_number'
  | 'unsupported_unit'
  | 'duplicate_in_batch'
  | 'catalog_collision'
  | 'conflicting_value';

export interface ValidationIssue {
  id: string;
  batchId: string;
  recordId: string;
  field: CanonicalField | 'record';
  ruleCode: ValidationRuleCode;
  severity: IssueSeverity;
  message: string;
  rawValue: string;
  normalizedValue?: string;
  suggestion?: string;
  resolution: IssueResolution;
  resolutionNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface AuditEvent {
  id: string;
  batchId: string;
  recordId?: string;
  issueId?: string;
  action: 'imported' | 'accepted_suggestion' | 'manual_edit' | 'ignored_warning' | 'excluded' | 'published' | 'reset';
  field?: string;
  beforeValue?: string;
  afterValue?: string;
  actor: 'Local user' | 'Validation engine';
  timestamp: string;
}

export interface WorkspaceSettings {
  id: 'workspace';
  checklistDismissed: boolean;
  sidebarCollapsed: boolean;
  theme: ThemePreference;
}

export type ThemePreference = 'system' | 'light' | 'dark';

export interface MemberProfile {
  id: 'local-owner';
  fullName: string;
  email: string;
  company: string;
  jobTitle: string;
  department: string;
  phone: string;
  location: string;
  timezone: string;
  role: 'Workspace owner';
  createdAt: string;
  updatedAt: string;
}

export interface MemberCredential {
  id: 'local-owner';
  email: string;
  salt: string;
  verifier: string;
  iterations: number;
  createdAt: string;
}

export interface RecoveryDraft {
  id: string;
  kind: 'import' | 'review';
  payload: unknown;
  updatedAt: string;
}

export interface ParsedSupplierFile {
  fileName: string;
  format: 'csv' | 'json';
  fileSize: number;
  fileHash: string;
  headers: string[];
  rows: Record<string, string>[];
  parseWarnings: string[];
}

export interface WorkbenchSnapshot {
  batches: ImportBatch[];
  records: CatalogRecord[];
  issues: ValidationIssue[];
  audits: AuditEvent[];
  settings: WorkspaceSettings;
}

export const CANONICAL_FIELDS: { id: CanonicalField; label: string; required?: boolean }[] = [
  { id: 'brand', label: 'Brand', required: true },
  { id: 'part_number', label: 'Part number', required: true },
  { id: 'description', label: 'Description' },
  { id: 'category', label: 'Category' },
  { id: 'weight', label: 'Weight' },
  { id: 'length', label: 'Length' },
  { id: 'temperature', label: 'Temperature' },
  { id: 'voltage', label: 'Voltage' },
];
