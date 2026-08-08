export interface ProductInput {
  brand: string;
  part_number: string;
  short_description: string;
  existing_sku?: string;
}

export type AttributeStatus = 'verified' | 'conflicting' | 'unverified' | 'low_confidence';

export interface ProductAttribute {
  key: string;
  label: string;
  value: string;
  raw_value: string;
  unit?: string;
  confidence: number;
  source_doc_id: string;
  source_doc_name: string;
  source_page?: number;
  source_snippet?: string;
  status: AttributeStatus;
}

export interface OCRBlock {
  id: string;
  page: number;
  bbox: [number, number, number, number]; // [x, y, width, height] percentage
  text: string;
  type: 'header' | 'table' | 'paragraph' | 'key_value' | 'spec_list';
  confidence: number;
}

export interface OCRTable {
  id: string;
  page: number;
  title: string;
  headers: string[];
  rows: string[][];
}

export interface DocumentSource {
  id: string;
  name: string;
  type: 'datasheet' | 'manual' | 'catalog_page' | 'erp_entry' | 'web_spec';
  url: string;
  file_type: 'pdf' | 'html' | 'image' | 'xlsx';
  pages_count: number;
  ocr_blocks: OCRBlock[];
  extracted_tables: OCRTable[];
  raw_text: string;
  reliability_score: number;
}

export interface ConflictSourceValue {
  source: string;
  value: string;
  confidence: number;
  doc_id: string;
}

export interface ValidationConflict {
  field: string;
  field_label: string;
  values: ConflictSourceValue[];
  status: 'open' | 'resolved';
  resolved_value?: string;
  resolved_by?: string;
  resolution_notes?: string;
  severity: 'high' | 'medium' | 'low';
}

export type PipelineStatus = 
  | 'draft' 
  | 'ingesting' 
  | 'source_discovery' 
  | 'ocr_processing' 
  | 'ai_extraction' 
  | 'normalizing' 
  | 'validating' 
  | 'auto_approved' 
  | 'review_needed' 
  | 'published';

export interface ProvenanceLog {
  timestamp: string;
  action: string;
  actor: string; // e.g. "System (OCR)", "AI Agent (GPT-4o)", "Human Reviewer"
  details: string;
}

export interface EnrichedProduct {
  id: string;
  brand: string;
  part_number: string;
  short_description: string;
  existing_sku?: string;
  canonical_sku: string;
  category: string;
  subcategory: string;
  matched_catalog_id?: string;
  match_confidence: number;
  attributes: Record<string, ProductAttribute>;
  sources: DocumentSource[];
  conflicts: ValidationConflict[];
  confidence_score: number; // 0.0 - 1.0
  status: PipelineStatus;
  created_at: string;
  updated_at: string;
  published_at?: string;
  provenance_history: ProvenanceLog[];
}

export interface KGNode {
  id: string;
  label: string;
  type: 'Product' | 'Specification' | 'Brand' | 'Document' | 'Category' | 'Supplier';
  properties: Record<string, any>;
  color?: string;
  x?: number;
  y?: number;
}

export interface KGEdge {
  id: string;
  source: string;
  target: string;
  relation: 'hasAttribute' | 'madeBy' | 'variantOf' | 'compatibleWith' | 'extractedFrom' | 'categorizedUnder';
  label?: string;
}

export interface KnowledgeGraph {
  nodes: KGNode[];
  edges: KGEdge[];
}

export interface ApiJob {
  job_id: string;
  product_id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  current_step: string;
  created_at: string;
  completed_at?: string;
  error?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  entity_type: string;
  entity_id: string;
  actor: string;
  details: string;
}

export interface SupplierFeed {
  id: string;
  supplier_name: string;
  feed_type: 'RSS' | 'Webhook' | 'FTP_Sync' | 'Web_Crawler';
  url: string;
  last_checked: string;
  status: 'active' | 'syncing' | 'error';
  new_docs_count: number;
  affected_products_count: number;
}

export type NavigationTab = 
  | 'overview' 
  | 'pipeline' 
  | 'catalog' 
  | 'document_ocr' 
  | 'knowledge_graph' 
  | 'review_studio' 
  | 'api_sandbox' 
  | 'monitoring' 
  | 'architecture' 
  | 'usecases' 
  | 'roadmap';
