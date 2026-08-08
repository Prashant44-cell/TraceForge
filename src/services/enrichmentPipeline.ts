import type { ProductInput, EnrichedProduct, PipelineStatus, DocumentSource } from '../types';

export interface PipelineProgressCallback {
  (step: PipelineStatus, message: string, progressPct: number, productState?: Partial<EnrichedProduct>): void;
}

export async function runProductEnrichmentPipeline(
  input: ProductInput,
  onProgress: PipelineProgressCallback
): Promise<EnrichedProduct> {
  const timestamp = new Date().toISOString();
  const productId = `prod-${Date.now().toString().slice(-4)}`;
  const canonicalSku = `CAN-${input.brand.substring(0, 3).toUpperCase()}-${input.part_number.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()}`;

  // Step 1: Ingest & Normalize Input
  onProgress('ingesting', `Received product input for ${input.brand} ${input.part_number}. Standardizing text...`, 15);
  await delay(800);

  // Step 2: Source Discovery (Vector Search + RAG Web Scrape)
  onProgress('source_discovery', `Querying RAG Vector DB & Web Scraper for datasheets, manuals, and ERP entries...`, 30);
  await delay(1000);

  const mockDiscoveredDocs: DocumentSource[] = [
    {
      id: `doc-${Date.now()}-1`,
      name: `${input.brand}_${input.part_number}_SpecSheet.pdf`,
      type: 'datasheet',
      url: `https://cdn.vendor.com/datasheets/${input.part_number}.pdf`,
      file_type: 'pdf',
      pages_count: 2,
      reliability_score: 0.98,
      raw_text: `${input.brand} Official Product Specification Sheet\nModel: ${input.part_number}\nDescription: ${input.short_description}\nVoltage: 24 V DC\nOperating Temp: -10°C to +65°C\nWeight: 1.85 kg\nEnclosure: IP65 Stainless Steel`,
      ocr_blocks: [
        { id: 'b-new-1', page: 1, bbox: [10, 10, 80, 15], text: `${input.brand} Official Specification Sheet`, type: 'header', confidence: 0.99 },
        { id: 'b-new-2', page: 1, bbox: [10, 30, 80, 50], text: `Model: ${input.part_number}\nVoltage: 24V DC\nWeight: 1.85 kg`, type: 'key_value', confidence: 0.95 }
      ],
      extracted_tables: [
        {
          id: 'tbl-new-1',
          page: 1,
          title: 'Physical & Electrical Parameters',
          headers: ['Property', 'Value', 'Unit'],
          rows: [
            ['Nominal Voltage', '24.0', 'V DC'],
            ['Net Weight', '1.85', 'kg'],
            ['Operating Temp', '-10 to 65', '°C']
          ]
        }
      ]
    },
    {
      id: `doc-${Date.now()}-2`,
      name: `ERP_Import_Legacy_${input.part_number}.html`,
      type: 'erp_entry',
      url: `https://erp.internal/items/${input.part_number}`,
      file_type: 'html',
      pages_count: 1,
      reliability_score: 0.84,
      raw_text: `ERP Item Entry: ${input.part_number}\nManufacturer: ${input.brand}\nWeight: 1.80 kg\nVoltage: 24 V DC`,
      ocr_blocks: [],
      extracted_tables: []
    }
  ];

  // Step 3: Document AI & OCR Parsing
  onProgress('ocr_processing', `Running Document AI OCR on 2 sources. Extracted 2 text blocks & 1 spec table...`, 45);
  await delay(1000);

  // Step 4: AI Attribute Extraction (LLM Grounded Prompt)
  onProgress('ai_extraction', `Executing LLM attribute extraction with schema prompts & source grounding...`, 60);
  await delay(1200);

  // Step 5: Normalization & Taxonomy Classification
  onProgress('normalizing', `Normalizing units (e.g. °F->°C, lbs->kg) and assigning taxonomy category...`, 75);
  await delay(800);

  // Step 6: Validation & Conflict Detection Engine
  onProgress('validating', `Running multi-source cross consistency & rule engine. Evaluating confidence...`, 90);
  await delay(800);

  // Determine conflicts and status
  const hasWeightDiscrepancy = true; // 1.85 kg vs 1.80 kg
  const confidenceScore = hasWeightDiscrepancy ? 0.76 : 0.96;
  const status: PipelineStatus = confidenceScore >= 0.90 ? 'auto_approved' : 'review_needed';

  const enrichedProduct: EnrichedProduct = {
    id: productId,
    brand: input.brand,
    part_number: input.part_number,
    short_description: input.short_description,
    existing_sku: input.existing_sku || undefined,
    canonical_sku: canonicalSku,
    category: 'Industrial Machinery & Components',
    subcategory: 'Enriched Equipment Hardware',
    matched_catalog_id: `CAT-GEN-${Math.floor(1000 + Math.random() * 9000)}`,
    match_confidence: 0.94,
    confidence_score: confidenceScore,
    status: status,
    created_at: timestamp,
    updated_at: timestamp,
    sources: mockDiscoveredDocs,
    attributes: {
      brand: { key: 'brand', label: 'Brand Name', value: input.brand, raw_value: input.brand, confidence: 0.99, source_doc_id: mockDiscoveredDocs[0].id, source_doc_name: mockDiscoveredDocs[0].name, source_page: 1, status: 'verified' },
      part_number: { key: 'part_number', label: 'Part / Model Number', value: input.part_number, raw_value: input.part_number, confidence: 0.99, source_doc_id: mockDiscoveredDocs[0].id, source_doc_name: mockDiscoveredDocs[0].name, source_page: 1, status: 'verified' },
      voltage: { key: 'voltage', label: 'Nominal Operating Voltage', value: '24 V DC', raw_value: '24 V DC', unit: 'V DC', confidence: 0.96, source_doc_id: mockDiscoveredDocs[0].id, source_doc_name: mockDiscoveredDocs[0].name, source_page: 1, status: 'verified' },
      operating_temp: { key: 'operating_temp', label: 'Operating Temp Range', value: '-10°C to +65°C', raw_value: '-10°C to +65°C', unit: '°C', confidence: 0.94, source_doc_id: mockDiscoveredDocs[0].id, source_doc_name: mockDiscoveredDocs[0].name, source_page: 1, status: 'verified' },
      weight: { key: 'weight', label: 'Net Product Weight', value: '1.85 kg', raw_value: '1.85 kg (PDF) vs 1.80 kg (ERP)', unit: 'kg', confidence: 0.65, source_doc_id: mockDiscoveredDocs[0].id, source_doc_name: mockDiscoveredDocs[0].name, source_page: 1, status: 'conflicting' },
      ip_rating: { key: 'ip_rating', label: 'Ingress Protection Code', value: 'IP65', raw_value: 'IP65', confidence: 0.93, source_doc_id: mockDiscoveredDocs[0].id, source_doc_name: mockDiscoveredDocs[0].name, source_page: 1, status: 'verified' }
    },
    conflicts: hasWeightDiscrepancy ? [
      {
        field: 'weight',
        field_label: 'Net Product Weight',
        severity: 'medium',
        status: 'open',
        values: [
          { source: mockDiscoveredDocs[0].name, value: '1.85 kg', confidence: 0.98, doc_id: mockDiscoveredDocs[0].id },
          { source: mockDiscoveredDocs[1].name, value: '1.80 kg', confidence: 0.84, doc_id: mockDiscoveredDocs[1].id }
        ]
      }
    ] : [],
    provenance_history: [
      { timestamp: timestamp, action: 'Ingested', actor: 'User Input API', details: `Ingested ${input.brand} ${input.part_number}` },
      { timestamp: timestamp, action: 'Discovery & OCR', actor: 'Document AI', details: 'Parsed 2 discovered sources' },
      { timestamp: timestamp, action: 'AI Extraction', actor: 'LLM Agent', details: 'Extracted 6 attributes' },
      { timestamp: timestamp, action: 'Validation', actor: 'Validation Engine', details: status === 'auto_approved' ? 'Passed all rules' : 'Discrepancy in [weight] routed item to HITL Review Studio' }
    ]
  };

  const finalStatusMsg = status === 'auto_approved' 
    ? `Product enriched and Auto-Approved with ${(confidenceScore * 100).toFixed(0)}% confidence!` 
    : `Product enriched with minor conflict in [weight]. Routed to Human Review Queue.`;

  onProgress(status, finalStatusMsg, 100, enrichedProduct);
  return enrichedProduct;
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
