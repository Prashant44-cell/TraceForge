import type { ProductInput, EnrichedProduct } from '../types';

export interface ApiCallResponse<T> {
  statusCode: number;
  data: T;
  executionTimeMs: number;
  timestamp: string;
}

export const ApiService = {
  // 1. Ingestion API
  async postProduct(input: ProductInput): Promise<ApiCallResponse<{ job_id: string; status: string; message: string }>> {
    const startTime = performance.now();
    await delay(350);
    const jobId = `job-${Math.floor(1000 + Math.random() * 9000)}`;
    const endTime = performance.now();

    return {
      statusCode: 202,
      data: {
        job_id: jobId,
        status: 'accepted',
        message: `Product ingestion job ${jobId} initialized for ${input.brand} ${input.part_number}.`
      },
      executionTimeMs: Math.round(endTime - startTime),
      timestamp: new Date().toISOString()
    };
  },

  // 2. Document Ingestion & OCR API
  async postDocument(_jobId: string, _sourceUrl: string): Promise<ApiCallResponse<{ doc_id: string; text: string; extracted_tables: any[]; status: string }>> {
    const startTime = performance.now();
    await delay(600);
    const docId = `doc-${Math.floor(100 + Math.random() * 899)}`;
    const endTime = performance.now();

    return {
      statusCode: 200,
      data: {
        doc_id: docId,
        text: `AcmeCo Official Technical Datasheet\nPart Number: AC1234\nVoltage: 12V DC\nWeight: 1.25 kg\nShaft: 5mm Stainless Steel`,
        extracted_tables: [
          { page: 1, headers: ['Parameter', 'Value'], rows: [['Voltage', '12V DC'], ['Mass', '1.25 kg']] }
        ],
        status: 'processed'
      },
      executionTimeMs: Math.round(endTime - startTime),
      timestamp: new Date().toISOString()
    };
  },

  // 3. Attribute Extraction API
  async postExtract(_docId: string, _schemaFields: string[]): Promise<ApiCallResponse<{ product_id: string; attributes: Record<string, string>; confidence: Record<string, number> }>> {
    const startTime = performance.now();
    await delay(500);
    const endTime = performance.now();

    const attributes: Record<string, string> = {
      brand: 'AcmeCo',
      model: 'AC1234',
      voltage: '12 V',
      max_rpm: '15000',
      weight: '1.25 kg'
    };

    const confidence: Record<string, number> = {
      brand: 0.99,
      model: 0.95,
      voltage: 0.90,
      max_rpm: 0.85,
      weight: 0.92
    };

    return {
      statusCode: 200,
      data: {
        product_id: 'job-7890',
        attributes,
        confidence
      },
      executionTimeMs: Math.round(endTime - startTime),
      timestamp: new Date().toISOString()
    };
  },

  // 4. RAG Query API (AI Copilot)
  async postAsk(question: string, _productId?: string): Promise<ApiCallResponse<{ answer: string; source_references: string[]; confidence: number }>> {
    const startTime = performance.now();
    await delay(700);
    const endTime = performance.now();

    let answer = "The max torque for model AC1234 is 0.50 N·m (5.1 kgf·cm) at 12V DC nominal operating voltage.";
    let refs = ["doc-456#page1", "doc-456#page2"];
    let confidence = 0.94;

    if (question.toLowerCase().includes('weight')) {
      answer = "According to AcmeCo Technical Datasheet v3, the net weight is 1.25 kg (1.24-1.26 kg range). Note that ERP record lists 1.2 kg, creating a flagged conflict.";
      refs = ["doc-456#page1", "doc-457#page1"];
      confidence = 0.88;
    } else if (question.toLowerCase().includes('plc') || question.toLowerCase().includes('siemens')) {
      answer = "The Siemens S7-1200 CPU 1214C includes 100 KB work memory, 14 digital inputs (24V DC), 10 transistor outputs, and 1 PROFINET RJ45 Ethernet port.";
      refs = ["doc-458#page1"];
      confidence = 0.98;
    }

    return {
      statusCode: 200,
      data: {
        answer,
        source_references: refs,
        confidence
      },
      executionTimeMs: Math.round(endTime - startTime),
      timestamp: new Date().toISOString()
    };
  },

  // 5. Validation API
  async postValidate(_productId: string, _values: Record<string, string[]>): Promise<ApiCallResponse<{ valid: Record<string, string>; conflicts: Record<string, string[]>; confidence_scores: Record<string, number>; decision: string }>> {
    const startTime = performance.now();
    await delay(450);
    const endTime = performance.now();

    return {
      statusCode: 200,
      data: {
        valid: {
          voltage: '12 V DC'
        },
        conflicts: {
          weight: ['1.2 kg (manual)', '1.25 kg (datasheet)']
        },
        confidence_scores: {
          weight: 0.60,
          voltage: 0.95
        },
        decision: 'review_needed'
      },
      executionTimeMs: Math.round(endTime - startTime),
      timestamp: new Date().toISOString()
    };
  },

  // 6. Publish API
  async postPublish(_productId: string, _productProfile?: Partial<EnrichedProduct>): Promise<ApiCallResponse<{ published: boolean; timestamp: string; sync_destinations: string[] }>> {
    const startTime = performance.now();
    await delay(550);
    const endTime = performance.now();

    return {
      statusCode: 200,
      data: {
        published: true,
        timestamp: new Date().toISOString(),
        sync_destinations: ['SAP ERP PIM Module', 'ElasticSearch E-commerce Index', 'GraphQL Catalog API']
      },
      executionTimeMs: Math.round(endTime - startTime),
      timestamp: new Date().toISOString()
    };
  }
};

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
