import type { EnrichedProduct, KnowledgeGraph, SupplierFeed, AuditLogEntry } from '../types';

export const INITIAL_PRODUCTS: EnrichedProduct[] = [
  {
    id: 'prod-001',
    brand: 'AcmeCo',
    part_number: 'AC1234',
    short_description: 'High-Torque 12V DC Industrial Electric Motor 15000 RPM',
    existing_sku: 'SKU-ACME-1234-M',
    canonical_sku: 'CAN-MOT-12V-AC1234',
    category: 'Electrical Motors & Actuators',
    subcategory: 'DC Permanent Magnet Motors',
    matched_catalog_id: 'CAT-IND-9942',
    match_confidence: 0.96,
    confidence_score: 0.72,
    status: 'review_needed',
    created_at: '2026-08-07T10:15:00Z',
    updated_at: '2026-08-08T08:30:00Z',
    provenance_history: [
      { timestamp: '2026-08-07T10:15:00Z', action: 'Ingested', actor: 'User API Ingestion', details: 'Minimal payload ingested (AcmeCo AC1234)' },
      { timestamp: '2026-08-07T10:15:05Z', action: 'Source Discovered', actor: 'Source Discovery Engine', details: 'Found official datasheet PDF and vendor ERP spec sheet' },
      { timestamp: '2026-08-07T10:15:20Z', action: 'OCR & AI Extraction', actor: 'Document AI + GPT-4o', details: 'Extracted 14 technical specifications across 2 documents' },
      { timestamp: '2026-08-07T10:15:35Z', action: 'Validation Failed', actor: 'Validation Engine', details: 'Conflict detected in [weight] field (1.2 kg vs 1.25 kg)' },
      { timestamp: '2026-08-07T10:15:36Z', action: 'Routed to HITL', actor: 'Workflow Router', details: 'Low overall confidence (0.72) triggered Human Review Queue' }
    ],
    sources: [
      {
        id: 'doc-456',
        name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf',
        type: 'datasheet',
        url: 'https://cdn.vendor.com/datasheets/AC1234_v3.pdf',
        file_type: 'pdf',
        pages_count: 2,
        reliability_score: 0.98,
        raw_text: `AcmeCo Power Motion Systems - Technical Specification Sheet
Model Number: AC1234
Product: High-Performance 12V DC Brushed Industrial Motor
Nominal Voltage: 12.0 V DC
No-Load Speed: 15,000 RPM (±5%)
Max Continuous Torque: 0.50 N·m (5.1 kgf·cm)
Operating Temperature Range: -20°C to +85°C
Shaft Diameter: 5.0 mm Stainless Steel 316
Housing Material: Die-cast Anodized Aluminum
Net Weight: 1.25 kg
Ingress Protection Rating: IP54 Dust & Splash Resistance
Certifications: CE, RoHS Compliant, UL 1004-1 Listed`,
        ocr_blocks: [
          { id: 'b1', page: 1, bbox: [10, 12, 80, 8], text: 'AcmeCo Power Motion Systems - Technical Specification Sheet', type: 'header', confidence: 0.99 },
          { id: 'b2', page: 1, bbox: [10, 25, 45, 30], text: 'Nominal Voltage: 12.0 V DC\nNo-Load Speed: 15,000 RPM\nMax Torque: 0.50 N·m\nShaft Diameter: 5.0 mm', type: 'key_value', confidence: 0.96 },
          { id: 'b3', page: 1, bbox: [58, 25, 38, 35], text: 'Material: Die-cast Aluminum\nNet Weight: 1.25 kg\nIP Rating: IP54\nCertifications: CE, RoHS, UL', type: 'key_value', confidence: 0.94 },
          { id: 'b4', page: 2, bbox: [10, 10, 80, 40], text: 'Performance Specifications Table', type: 'table', confidence: 0.97 }
        ],
        extracted_tables: [
          {
            id: 'tbl-1',
            page: 2,
            title: 'Electric Motor Mechanical Parameters',
            headers: ['Parameter', 'Min', 'Typical', 'Max', 'Unit'],
            rows: [
              ['Voltage Rating', '10.8', '12.0', '13.2', 'V DC'],
              ['Stall Current', '18.5', '22.0', '24.5', 'A'],
              ['Shaft Length', '19.8', '20.0', '20.2', 'mm'],
              ['Mass Weight', '1.24', '1.25', '1.26', 'kg']
            ]
          }
        ]
      },
      {
        id: 'doc-457',
        name: 'Internal_ERP_Item_Master_Record_AC1234.json',
        type: 'erp_entry',
        url: 'https://erp.internal.acmeco.com/api/items/AC1234',
        file_type: 'html',
        pages_count: 1,
        reliability_score: 0.85,
        raw_text: `ERP Item ID: ITEM-9942
Manufacturer: AcmeCo
Part Number: AC1234
Short Name: 12V Motor 15k RPM
Recorded Weight: 1.2 kg
Supplied Voltage: 12V DC
Material Standard: Steel / Aluminum Composite`,
        ocr_blocks: [
          { id: 'b10', page: 1, bbox: [5, 5, 90, 90], text: 'ERP Item Master Record AC1234 Weight: 1.2 kg Voltage: 12V DC', type: 'key_value', confidence: 0.99 }
        ],
        extracted_tables: []
      }
    ],
    attributes: {
      brand: { key: 'brand', label: 'Brand Name', value: 'AcmeCo', raw_value: 'AcmeCo', confidence: 0.99, source_doc_id: 'doc-456', source_doc_name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf', source_page: 1, status: 'verified' },
      part_number: { key: 'part_number', label: 'Model / Part Number', value: 'AC1234', raw_value: 'AC1234', confidence: 0.99, source_doc_id: 'doc-456', source_doc_name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf', source_page: 1, status: 'verified' },
      voltage: { key: 'voltage', label: 'Nominal Operating Voltage', value: '12 V DC', raw_value: '12.0 V DC', unit: 'V DC', confidence: 0.95, source_doc_id: 'doc-456', source_doc_name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf', source_page: 1, status: 'verified' },
      max_rpm: { key: 'max_rpm', label: 'No-Load Max Speed', value: '15000 RPM', raw_value: '15,000 RPM', unit: 'RPM', confidence: 0.96, source_doc_id: 'doc-456', source_doc_name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf', source_page: 1, status: 'verified' },
      max_torque: { key: 'max_torque', label: 'Maximum Continuous Torque', value: '0.5 N·m', raw_value: '0.50 N·m', unit: 'N·m', confidence: 0.94, source_doc_id: 'doc-456', source_doc_name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf', source_page: 1, status: 'verified' },
      weight: { key: 'weight', label: 'Net Product Weight', value: '1.25 kg', raw_value: '1.25 kg (Datasheet) / 1.2 kg (ERP)', unit: 'kg', confidence: 0.60, source_doc_id: 'doc-456', source_doc_name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf', source_page: 1, status: 'conflicting' },
      shaft_diameter: { key: 'shaft_diameter', label: 'Shaft Outer Diameter', value: '5 mm', raw_value: '5.0 mm', unit: 'mm', confidence: 0.95, source_doc_id: 'doc-456', source_doc_name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf', source_page: 1, status: 'verified' },
      housing_material: { key: 'housing_material', label: 'Housing Enclosure Material', value: 'Anodized Aluminum', raw_value: 'Die-cast Anodized Aluminum', confidence: 0.92, source_doc_id: 'doc-456', source_doc_name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf', source_page: 1, status: 'verified' },
      ip_rating: { key: 'ip_rating', label: 'Ingress Protection Code', value: 'IP54', raw_value: 'IP54', confidence: 0.97, source_doc_id: 'doc-456', source_doc_name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf', source_page: 1, status: 'verified' },
      certifications: { key: 'certifications', label: 'Compliance & Standards', value: 'CE, RoHS, UL 1004-1', raw_value: 'CE, RoHS Compliant, UL 1004-1 Listed', confidence: 0.98, source_doc_id: 'doc-456', source_doc_name: 'AcmeCo_AC1234_Technical_Datasheet_v3.pdf', source_page: 1, status: 'verified' }
    },
    conflicts: [
      {
        field: 'weight',
        field_label: 'Net Product Weight',
        severity: 'medium',
        status: 'open',
        values: [
          { source: 'AcmeCo Technical Datasheet v3', value: '1.25 kg', confidence: 0.98, doc_id: 'doc-456' },
          { source: 'Internal ERP Item Master Record', value: '1.2 kg', confidence: 0.85, doc_id: 'doc-457' }
        ]
      }
    ]
  },
  {
    id: 'prod-002',
    brand: 'Siemens',
    part_number: '6ES7214-1AG40-0XB0',
    short_description: 'SIMATIC S7-1200 CPU 1214C DC/DC/DC Compact PLC Controller',
    existing_sku: 'SKU-SIE-S71214C',
    canonical_sku: 'CAN-PLC-SIE-S71214C',
    category: 'Industrial Automation & Control',
    subcategory: 'Programmable Logic Controllers (PLC)',
    matched_catalog_id: 'CAT-AUT-0012',
    match_confidence: 0.99,
    confidence_score: 0.97,
    status: 'published',
    created_at: '2026-08-05T09:00:00Z',
    updated_at: '2026-08-06T14:20:00Z',
    published_at: '2026-08-06T14:20:00Z',
    provenance_history: [
      { timestamp: '2026-08-05T09:00:00Z', action: 'Ingested', actor: 'Automated Catalog Ingestion', details: 'Full SKU ingested from Siemens Master Feed' },
      { timestamp: '2026-08-05T09:02:10Z', action: 'Auto-Validated', actor: 'Validation Engine', details: 'All 18 attributes passed technical rules with 97%+ confidence' },
      { timestamp: '2026-08-06T14:20:00Z', action: 'Published', actor: 'API Publisher Service', details: 'Pushed to ERP, SAP PIM, and E-commerce ElasticSearch Index' }
    ],
    sources: [
      {
        id: 'doc-458',
        name: 'Siemens_S71200_CPU1214C_Manual_EN.pdf',
        type: 'datasheet',
        url: 'https://support.industry.siemens.com/cs/attachments/manual/S71200_Manual.pdf',
        file_type: 'pdf',
        pages_count: 5,
        reliability_score: 0.99,
        raw_text: `Siemens SIMATIC S7-1200 Industrial Automation Controller
Product Type: CPU 1214C Compact CPU
Catalog Number: 6ES7214-1AG40-0XB0
Power Supply: 24 V DC (Permissible range 20.4 to 28.8 V DC)
Work Memory: 100 KB Integrated Work Memory
Digital Inputs: 14 On-board Inputs 24V DC
Digital Outputs: 10 On-board Transistor Outputs 24V DC
Analog Inputs: 2 On-board Inputs 0 to 10V DC
Communication Interfaces: 1 PROFINET RJ45 Ethernet Port (10/100 Mbit/s)
Dimensions (W x H x D): 110 x 100 x 75 mm
Mounting: DIN Rail 35 mm or Direct Wall Panel Mount
Operating Temperature: -20°C to +60°C horizontal installation`,
        ocr_blocks: [
          { id: 'b20', page: 1, bbox: [15, 10, 70, 15], text: 'Siemens SIMATIC S7-1200 CPU 1214C Manual', type: 'header', confidence: 0.99 },
          { id: 'b21', page: 1, bbox: [15, 30, 70, 50], text: 'Work Memory: 100 KB\nDI: 14 / DO: 10 / AI: 2\nPower Supply: 24V DC\nInterface: PROFINET', type: 'key_value', confidence: 0.98 }
        ],
        extracted_tables: []
      }
    ],
    attributes: {
      brand: { key: 'brand', label: 'Brand', value: 'Siemens', raw_value: 'Siemens', confidence: 0.99, source_doc_id: 'doc-458', source_doc_name: 'Siemens_S71200_CPU1214C_Manual_EN.pdf', source_page: 1, status: 'verified' },
      part_number: { key: 'part_number', label: 'Part Number', value: '6ES7214-1AG40-0XB0', raw_value: '6ES7214-1AG40-0XB0', confidence: 0.99, source_doc_id: 'doc-458', source_doc_name: 'Siemens_S71200_CPU1214C_Manual_EN.pdf', source_page: 1, status: 'verified' },
      voltage: { key: 'voltage', label: 'Supply Voltage', value: '24 V DC', raw_value: '24 V DC', unit: 'V DC', confidence: 0.98, source_doc_id: 'doc-458', source_doc_name: 'Siemens_S71200_CPU1214C_Manual_EN.pdf', source_page: 1, status: 'verified' },
      work_memory: { key: 'work_memory', label: 'Integrated Work Memory', value: '100 KB', raw_value: '100 KB', unit: 'KB', confidence: 0.98, source_doc_id: 'doc-458', source_doc_name: 'Siemens_S71200_CPU1214C_Manual_EN.pdf', source_page: 1, status: 'verified' },
      digital_inputs: { key: 'digital_inputs', label: 'Digital Inputs Count', value: '14', raw_value: '14 On-board Inputs', confidence: 0.97, source_doc_id: 'doc-458', source_doc_name: 'Siemens_S71200_CPU1214C_Manual_EN.pdf', source_page: 1, status: 'verified' },
      digital_outputs: { key: 'digital_outputs', label: 'Digital Outputs Count', value: '10', raw_value: '10 Transistor Outputs', confidence: 0.97, source_doc_id: 'doc-458', source_doc_name: 'Siemens_S71200_CPU1214C_Manual_EN.pdf', source_page: 1, status: 'verified' },
      comm_protocol: { key: 'comm_protocol', label: 'Communication Interface', value: 'PROFINET Ethernet RJ45', raw_value: '1 PROFINET RJ45 Ethernet Port', confidence: 0.99, source_doc_id: 'doc-458', source_doc_name: 'Siemens_S71200_CPU1214C_Manual_EN.pdf', source_page: 1, status: 'verified' },
      dimensions: { key: 'dimensions', label: 'Dimensions (W x H x D)', value: '110 x 100 x 75 mm', raw_value: '110 x 100 x 75 mm', unit: 'mm', confidence: 0.96, source_doc_id: 'doc-458', source_doc_name: 'Siemens_S71200_CPU1214C_Manual_EN.pdf', source_page: 1, status: 'verified' }
    },
    conflicts: []
  },
  {
    id: 'prod-003',
    brand: 'Schneider Electric',
    part_number: 'C10N32D100',
    short_description: 'Compact NSX100N Circuit Breaker 3P 100A MicroLogic 2.2',
    existing_sku: 'SKU-SCH-NSX100N',
    canonical_sku: 'CAN-CB-SCH-NSX100N',
    category: 'Electrical Distribution & Protection',
    subcategory: 'Molded Case Circuit Breakers (MCCB)',
    matched_catalog_id: 'CAT-ELE-4411',
    match_confidence: 0.94,
    confidence_score: 0.68,
    status: 'review_needed',
    created_at: '2026-08-07T16:40:00Z',
    updated_at: '2026-08-08T07:10:00Z',
    provenance_history: [
      { timestamp: '2026-08-07T16:40:00Z', action: 'Ingested', actor: 'Web Form Portal', details: 'User uploaded Schneider catalog sheet' },
      { timestamp: '2026-08-07T16:41:15Z', action: 'Validation Discrepancy', actor: 'Validation Engine', details: 'Max operating temperature conflict: Datasheet says 50°C, Industrial spec sheet says 70°C' }
    ],
    sources: [
      {
        id: 'doc-459',
        name: 'Schneider_NSX100N_SpecSheet_2025.pdf',
        type: 'datasheet',
        url: 'https://schneider.com/docs/NSX100N.pdf',
        file_type: 'pdf',
        pages_count: 3,
        reliability_score: 0.95,
        raw_text: `Schneider Electric Compact NSX100N Circuit Breaker
Number of Poles: 3P (3 Poles)
Rated Current: 100 A at 40°C
Breaking Capacity: 36 kA at 415 V AC
Trip Unit: MicroLogic 2.2 Electronic Trip Unit
Rated Operational Temp: -25°C to +50°C
Subsequent Derating Temp: 70°C Max With Thermal Derating Factor`,
        ocr_blocks: [
          { id: 'b30', page: 1, bbox: [10, 10, 80, 20], text: 'Schneider Electric Compact NSX100N', type: 'header', confidence: 0.98 },
          { id: 'b31', page: 1, bbox: [10, 35, 80, 40], text: 'Rated Current: 100A\nPoles: 3P\nBreaking Capacity: 36 kA\nOperating Temp: 50°C', type: 'key_value', confidence: 0.92 }
        ],
        extracted_tables: []
      },
      {
        id: 'doc-460',
        name: 'Industrial_Heavy_Duty_Catalog_Extract_2026.pdf',
        type: 'catalog_page',
        url: 'https://distributor.com/catalogs/heavy_duty_elec.pdf',
        file_type: 'pdf',
        pages_count: 1,
        reliability_score: 0.82,
        raw_text: `Heavy Duty MCCB Comparison Table
Schneider Compact NSX100N (C10N32D100)
Ampere Rating: 100 A
Maximum Permissible Ambient Temp: 70°C (High Temp Spec)`,
        ocr_blocks: [],
        extracted_tables: []
      }
    ],
    attributes: {
      brand: { key: 'brand', label: 'Brand', value: 'Schneider Electric', raw_value: 'Schneider Electric', confidence: 0.99, source_doc_id: 'doc-459', source_doc_name: 'Schneider_NSX100N_SpecSheet_2025.pdf', source_page: 1, status: 'verified' },
      part_number: { key: 'part_number', label: 'Part Number', value: 'C10N32D100', raw_value: 'C10N32D100', confidence: 0.98, source_doc_id: 'doc-459', source_doc_name: 'Schneider_NSX100N_SpecSheet_2025.pdf', source_page: 1, status: 'verified' },
      poles: { key: 'poles', label: 'Number of Poles', value: '3P', raw_value: '3P (3 Poles)', confidence: 0.97, source_doc_id: 'doc-459', source_doc_name: 'Schneider_NSX100N_SpecSheet_2025.pdf', source_page: 1, status: 'verified' },
      rated_current: { key: 'rated_current', label: 'Rated Current', value: '100 A', raw_value: '100 A', unit: 'A', confidence: 0.98, source_doc_id: 'doc-459', source_doc_name: 'Schneider_NSX100N_SpecSheet_2025.pdf', source_page: 1, status: 'verified' },
      breaking_capacity: { key: 'breaking_capacity', label: 'Breaking Capacity', value: '36 kA @ 415V', raw_value: '36 kA at 415 V AC', unit: 'kA', confidence: 0.95, source_doc_id: 'doc-459', source_doc_name: 'Schneider_NSX100N_SpecSheet_2025.pdf', source_page: 1, status: 'verified' },
      operating_temp: { key: 'operating_temp', label: 'Max Operating Temp', value: '50°C', raw_value: '50°C (Datasheet) vs 70°C (Distributor Catalog)', unit: '°C', confidence: 0.55, source_doc_id: 'doc-459', source_doc_name: 'Schneider_NSX100N_SpecSheet_2025.pdf', source_page: 1, status: 'conflicting' }
    },
    conflicts: [
      {
        field: 'operating_temp',
        field_label: 'Max Operating Temp',
        severity: 'high',
        status: 'open',
        values: [
          { source: 'Schneider Official SpecSheet', value: '50°C (Nominal)', confidence: 0.95, doc_id: 'doc-459' },
          { source: 'Heavy Duty Distributor Catalog', value: '70°C (High-Temp)', confidence: 0.82, doc_id: 'doc-460' }
        ]
      }
    ]
  },
  {
    id: 'prod-004',
    brand: 'Bosch Rexroth',
    part_number: 'R902401234',
    short_description: 'A10VSO Series 31 Axial Piston Variable Pump 45 cm³/rev',
    existing_sku: 'SKU-REX-A10VSO45',
    canonical_sku: 'CAN-HYD-PUMP-A10VSO45',
    category: 'Fluid Power & Hydraulics',
    subcategory: 'Axial Piston Pumps',
    matched_catalog_id: 'CAT-HYD-0881',
    match_confidence: 0.98,
    confidence_score: 0.94,
    status: 'auto_approved',
    created_at: '2026-08-06T11:20:00Z',
    updated_at: '2026-08-07T08:15:00Z',
    provenance_history: [
      { timestamp: '2026-08-06T11:20:00Z', action: 'Ingested', actor: 'Automated Crawlers', details: 'Discovered updated PDF brochure on Rexroth website' },
      { timestamp: '2026-08-06T11:21:40Z', action: 'Auto-Approved', actor: 'Confidence Engine', details: 'Passed auto-approval threshold (0.94 > 0.90 cutoff)' }
    ],
    sources: [
      {
        id: 'doc-461',
        name: 'Rexroth_A10VSO_Technical_Brochure.pdf',
        type: 'datasheet',
        url: 'https://boschrexroth.com/pumps/A10VSO.pdf',
        file_type: 'pdf',
        pages_count: 4,
        reliability_score: 0.97,
        raw_text: `Bosch Rexroth Hydraulic Technology
A10VSO Variable Displacement Axial Piston Pump
Size: 45 cm³/rev
Nominal Operating Pressure: 280 bar (4000 psi)
Peak Pressure: 350 bar (5000 psi)
Maximum Rotation Speed: 2600 RPM
Fluid Compatibility: Mineral Oil HLP according to DIN 51524`,
        ocr_blocks: [],
        extracted_tables: []
      }
    ],
    attributes: {
      brand: { key: 'brand', label: 'Brand', value: 'Bosch Rexroth', raw_value: 'Bosch Rexroth', confidence: 0.99, source_doc_id: 'doc-461', source_doc_name: 'Rexroth_A10VSO_Technical_Brochure.pdf', source_page: 1, status: 'verified' },
      part_number: { key: 'part_number', label: 'Part Number', value: 'R902401234', raw_value: 'R902401234', confidence: 0.98, source_doc_id: 'doc-461', source_doc_name: 'Rexroth_A10VSO_Technical_Brochure.pdf', source_page: 1, status: 'verified' },
      displacement: { key: 'displacement', label: 'Displacement per Rev', value: '45 cm³/rev', raw_value: '45 cm³/rev', unit: 'cm³/rev', confidence: 0.96, source_doc_id: 'doc-461', source_doc_name: 'Rexroth_A10VSO_Technical_Brochure.pdf', source_page: 1, status: 'verified' },
      nominal_pressure: { key: 'nominal_pressure', label: 'Nominal Pressure', value: '280 bar', raw_value: '280 bar (4000 psi)', unit: 'bar', confidence: 0.97, source_doc_id: 'doc-461', source_doc_name: 'Rexroth_A10VSO_Technical_Brochure.pdf', source_page: 1, status: 'verified' },
      max_speed: { key: 'max_speed', label: 'Maximum Rotation Speed', value: '2600 RPM', raw_value: '2600 RPM', unit: 'RPM', confidence: 0.95, source_doc_id: 'doc-461', source_doc_name: 'Rexroth_A10VSO_Technical_Brochure.pdf', source_page: 1, status: 'verified' }
    },
    conflicts: []
  },
  {
    id: 'prod-005',
    brand: 'Fluke',
    part_number: 'FLUKE-87-5',
    short_description: 'Fluke 87V Industrial True-RMS Digital Multimeter',
    existing_sku: 'SKU-FLK-87V',
    canonical_sku: 'CAN-TST-FLK-87V',
    category: 'Test & Measurement Equipment',
    subcategory: 'Digital Multimeters (DMM)',
    matched_catalog_id: 'CAT-TST-0087',
    match_confidence: 0.99,
    confidence_score: 0.99,
    status: 'published',
    created_at: '2026-08-04T08:00:00Z',
    updated_at: '2026-08-04T12:00:00Z',
    published_at: '2026-08-04T12:00:00Z',
    provenance_history: [
      { timestamp: '2026-08-04T08:00:00Z', action: 'Published', actor: 'System', details: 'Full verified baseline datasheet published' }
    ],
    sources: [
      {
        id: 'doc-462',
        name: 'Fluke_87V_Datasheet.pdf',
        type: 'datasheet',
        url: 'https://fluke.com/datasheets/87v.pdf',
        file_type: 'pdf',
        pages_count: 2,
        reliability_score: 0.99,
        raw_text: `Fluke 87V True-RMS Digital Multimeter
Voltage DC/AC Range: 1000 V
Current AC/DC Range: 10 A (20 A for 30 seconds max)
Safety Rating: CAT IV 600 V / CAT III 1000 V
Bandwidth: 20 kHz
Display: 4-1/2 digit mode (20,000 counts) with backlight`,
        ocr_blocks: [],
        extracted_tables: []
      }
    ],
    attributes: {
      brand: { key: 'brand', label: 'Brand', value: 'Fluke', raw_value: 'Fluke', confidence: 0.99, source_doc_id: 'doc-462', source_doc_name: 'Fluke_87V_Datasheet.pdf', source_page: 1, status: 'verified' },
      part_number: { key: 'part_number', label: 'Part Number', value: 'FLUKE-87-5', raw_value: 'FLUKE-87-5', confidence: 0.99, source_doc_id: 'doc-462', source_doc_name: 'Fluke_87V_Datasheet.pdf', source_page: 1, status: 'verified' },
      max_voltage: { key: 'max_voltage', label: 'Max AC/DC Voltage', value: '1000 V', raw_value: '1000 V', unit: 'V', confidence: 0.99, source_doc_id: 'doc-462', source_doc_name: 'Fluke_87V_Datasheet.pdf', source_page: 1, status: 'verified' },
      safety_category: { key: 'safety_category', label: 'Safety Rating Category', value: 'CAT IV 600V / CAT III 1000V', raw_value: 'CAT IV 600 V / CAT III 1000 V', confidence: 0.99, source_doc_id: 'doc-462', source_doc_name: 'Fluke_87V_Datasheet.pdf', source_page: 1, status: 'verified' }
    },
    conflicts: []
  }
];

export const INITIAL_KNOWLEDGE_GRAPH: KnowledgeGraph = {
  nodes: [
    // Products
    { id: 'prod-001', label: 'AcmeCo AC1234 Motor', type: 'Product', color: '#3b82f6', properties: { sku: 'CAN-MOT-12V-AC1234', brand: 'AcmeCo' } },
    { id: 'prod-002', label: 'Siemens S7-1200 PLC', type: 'Product', color: '#3b82f6', properties: { sku: 'CAN-PLC-SIE-S71214C', brand: 'Siemens' } },
    { id: 'prod-003', label: 'Schneider NSX100N MCCB', type: 'Product', color: '#3b82f6', properties: { sku: 'CAN-CB-SCH-NSX100N', brand: 'Schneider Electric' } },
    { id: 'prod-004', label: 'Bosch Rexroth A10VSO Pump', type: 'Product', color: '#3b82f6', properties: { sku: 'CAN-HYD-PUMP-A10VSO45', brand: 'Bosch Rexroth' } },
    { id: 'prod-005', label: 'Fluke 87V Multimeter', type: 'Product', color: '#3b82f6', properties: { sku: 'CAN-TST-FLK-87V', brand: 'Fluke' } },

    // Brands
    { id: 'brand-acme', label: 'AcmeCo', type: 'Brand', color: '#a855f7', properties: { country: 'USA', tier: 'Industrial Components' } },
    { id: 'brand-siemens', label: 'Siemens', type: 'Brand', color: '#a855f7', properties: { country: 'Germany', tier: 'Enterprise Tier 1' } },
    { id: 'brand-schneider', label: 'Schneider Electric', type: 'Brand', color: '#a855f7', properties: { country: 'France', tier: 'Enterprise Tier 1' } },
    { id: 'brand-bosch', label: 'Bosch Rexroth', type: 'Brand', color: '#a855f7', properties: { country: 'Germany', tier: 'Enterprise Tier 1' } },

    // Categories
    { id: 'cat-motors', label: 'Electrical Motors', type: 'Category', color: '#10b981', properties: { code: 'CAT-MOT' } },
    { id: 'cat-automation', label: 'Industrial Automation', type: 'Category', color: '#10b981', properties: { code: 'CAT-AUT' } },
    { id: 'cat-elec', label: 'Electrical Protection', type: 'Category', color: '#10b981', properties: { code: 'CAT-ELE' } },

    // Specifications
    { id: 'spec-12v', label: 'Voltage: 12V DC', type: 'Specification', color: '#f59e0b', properties: { value: '12', unit: 'V DC' } },
    { id: 'spec-15k', label: 'Speed: 15000 RPM', type: 'Specification', color: '#f59e0b', properties: { value: '15000', unit: 'RPM' } },
    { id: 'spec-24v', label: 'Power: 24V DC', type: 'Specification', color: '#f59e0b', properties: { value: '24', unit: 'V DC' } },
    { id: 'spec-profinet', label: 'Protocol: PROFINET', type: 'Specification', color: '#f59e0b', properties: { value: 'PROFINET' } },
    { id: 'spec-36ka', label: 'Break Cap: 36kA', type: 'Specification', color: '#f59e0b', properties: { value: '36', unit: 'kA' } },

    // Documents
    { id: 'doc-456', label: 'AcmeCo_AC1234_Datasheet.pdf', type: 'Document', color: '#ef4444', properties: { type: 'datasheet' } },
    { id: 'doc-458', label: 'Siemens_S71200_Manual.pdf', type: 'Document', color: '#ef4444', properties: { type: 'datasheet' } }
  ],
  edges: [
    { id: 'e1', source: 'prod-001', target: 'brand-acme', relation: 'madeBy', label: 'manufactured by' },
    { id: 'e2', source: 'prod-002', target: 'brand-siemens', relation: 'madeBy', label: 'manufactured by' },
    { id: 'e3', source: 'prod-003', target: 'brand-schneider', relation: 'madeBy', label: 'manufactured by' },
    { id: 'e4', source: 'prod-004', target: 'brand-bosch', relation: 'madeBy', label: 'manufactured by' },

    { id: 'e5', source: 'prod-001', target: 'cat-motors', relation: 'categorizedUnder', label: 'in category' },
    { id: 'e6', source: 'prod-002', target: 'cat-automation', relation: 'categorizedUnder', label: 'in category' },
    { id: 'e7', source: 'prod-003', target: 'cat-elec', relation: 'categorizedUnder', label: 'in category' },

    { id: 'e8', source: 'prod-001', target: 'spec-12v', relation: 'hasAttribute', label: 'operates at' },
    { id: 'e9', source: 'prod-001', target: 'spec-15k', relation: 'hasAttribute', label: 'runs at' },
    { id: 'e10', source: 'prod-002', target: 'spec-24v', relation: 'hasAttribute', label: 'powered by' },
    { id: 'e11', source: 'prod-002', target: 'spec-profinet', relation: 'hasAttribute', label: 'supports' },
    { id: 'e12', source: 'prod-003', target: 'spec-36ka', relation: 'hasAttribute', label: 'breaking capacity' },

    { id: 'e13', source: 'prod-001', target: 'doc-456', relation: 'extractedFrom', label: 'documented in' },
    { id: 'e14', source: 'prod-002', target: 'doc-458', relation: 'extractedFrom', label: 'documented in' }
  ]
};

export const MOCK_SUPPLIER_FEEDS: SupplierFeed[] = [
  { id: 'feed-1', supplier_name: 'AcmeCo Global Datasheet Hub', feed_type: 'Webhook', url: 'https://api.acmeco.com/v1/feeds/datasheets', last_checked: '2026-08-08T08:00:00Z', status: 'active', new_docs_count: 3, affected_products_count: 5 },
  { id: 'feed-2', supplier_name: 'Siemens Industry Support Portal', feed_type: 'RSS', url: 'https://support.industry.siemens.com/rss/updates.xml', last_checked: '2026-08-08T07:30:00Z', status: 'active', new_docs_count: 12, affected_products_count: 18 },
  { id: 'feed-3', supplier_name: 'Schneider Product Master Sync', feed_type: 'FTP_Sync', url: 'ftp://ftp.schneider-electric.com/pim_exports', last_checked: '2026-08-07T22:00:00Z', status: 'active', new_docs_count: 1, affected_products_count: 2 },
  { id: 'feed-4', supplier_name: 'Bosch Rexroth CAD/PDF Crawler', feed_type: 'Web_Crawler', url: 'https://www.boschrexroth.com/en/us/products/', last_checked: '2026-08-08T06:15:00Z', status: 'syncing', new_docs_count: 8, affected_products_count: 11 }
];

export const MOCK_AUDIT_LOGS: AuditLogEntry[] = [
  { id: 'log-1', timestamp: '2026-08-08T08:30:00Z', action: 'Conflict Flagged', entity_type: 'Product', entity_id: 'prod-001', actor: 'Validation Engine v2.4', details: 'Weight discrepancy between Datasheet (1.25kg) and ERP (1.2kg)' },
  { id: 'log-2', timestamp: '2026-08-08T07:15:00Z', action: 'RAG Retrieval', entity_type: 'Document', entity_id: 'doc-456', actor: 'AI Copilot Agent', details: 'Retrieved 3 chunks from AcmeCo AC1234 PDF for query: max torque' },
  { id: 'log-3', timestamp: '2026-08-07T16:41:00Z', action: 'OCR Spec Table Parsed', entity_type: 'Document', entity_id: 'doc-459', actor: 'Document AI OCR', details: 'Detected 1 table with 6 rows on Page 1 of Schneider NSX100N PDF' },
  { id: 'log-4', timestamp: '2026-08-06T14:20:00Z', action: 'Published to PIM', entity_type: 'Product', entity_id: 'prod-002', actor: 'Publish API Service', details: 'Successfully pushed Siemens S7-1200 canonical profile to SAP ERP & ElasticSearch' }
];
