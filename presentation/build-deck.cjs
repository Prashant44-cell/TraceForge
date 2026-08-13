const pptxgen = require('pptxgenjs');
const path = require('path');

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'TraceForge';
pptx.subject = 'TraceForge Supplier Catalog Quality Workbench';
pptx.title = 'TraceForge — From Supplier Files to Trusted Catalog Data';
pptx.company = 'TraceForge';
pptx.lang = 'en-US';
pptx.theme = {
  headFontFace: 'Arial',
  bodyFontFace: 'Arial',
  lang: 'en-US',
};
pptx.defineSlideMaster({
  title: 'TRACEFORGE',
  background: { color: '080C14' },
  objects: [
    { line: { x: 0.5, y: 7.12, w: 12.33, h: 0, line: { color: '243244', transparency: 22, width: 0.7 } } },
    { text: { text: 'TRACEFORGE  /  SUPPLIER CATALOG QUALITY WORKBENCH', options: { x: 0.55, y: 7.19, w: 5.6, h: 0.14, fontFace: 'Aptos', fontSize: 6.8, bold: true, color: '8291A6', charSpacing: 1.3, margin: 0 } } },
  ],
  slideNumber: { x: 12.18, y: 7.16, w: 0.55, h: 0.2, color: '8291A6', fontFace: 'Aptos', fontSize: 7.5, bold: true, align: 'right', margin: 0 },
});

const C = {
  bg: '080C14', panel: '111925', panel2: '162233', navy: '0B1320',
  text: 'F8FAFC', muted: 'A6B3C4', steel: '64748B', border: '2B3A4D',
  cyan: '38BDF8', blue: '0EA5E9', green: '34D399', amber: 'F59E0B', red: 'F87171', white: 'FFFFFF',
};
const SH = pptx.ShapeType;
const A = (n) => path.join(__dirname, 'assets', n);

function rect(slide, x, y, w, h, fill, transparency = 0, radius = true, line = C.border) {
  slide.addShape(radius ? SH.roundRect : SH.rect, { x, y, w, h, rectRadius: 0.08, fill: { color: fill, transparency }, line: { color: line, transparency: line === fill ? 100 : 0, width: 0.7 } });
}
function txt(slide, text, x, y, w, h, size = 18, color = C.text, opts = {}) {
  slide.addText(text, { x, y, w, h, fontFace: opts.fontFace || 'Aptos', fontSize: size, color, bold: !!opts.bold, margin: opts.margin ?? 0, valign: opts.valign || 'mid', align: opts.align || 'left', breakLine: false, fit: 'shrink', bullet: opts.bullet, paraSpaceAfterPt: opts.paraSpaceAfterPt, charSpacing: opts.charSpacing, italic: opts.italic, transparency: opts.transparency, isTextBox: true });
}
function title(slide, kicker, heading, sub = '') {
  txt(slide, kicker.toUpperCase(), 0.58, 0.34, 4.8, 0.26, 8, C.cyan, { bold: true, charSpacing: 1.8 });
  txt(slide, heading, 0.56, 0.68, 12.15, 0.56, 25, C.text, { bold: true });
  if (sub) txt(slide, sub, 0.58, 1.29, 11.6, 0.38, 11.5, C.muted);
}
function image(slide, file, x = 0, y = 0, w = 13.333, h = 7.5) {
  slide.addImage({ path: A(file), x, y, w, h });
}
function pill(slide, text, x, y, w, color = C.cyan) {
  rect(slide, x, y, w, 0.3, color, 82, true, color);
  slide.addShape(SH.ellipse, { x: x + 0.12, y: y + 0.105, w: 0.085, h: 0.085, fill: { color }, line: { transparency: 100 } });
  txt(slide, text, x + 0.25, y + 0.02, w - 0.32, 0.25, 8, color, { bold: true });
}
function metric(slide, value, label, x, y, w, accent = C.cyan) {
  rect(slide, x, y, w, 0.92, C.panel, 4, true);
  slide.addShape(SH.rect, { x, y, w: 0.05, h: 0.92, fill: { color: accent }, line: { transparency: 100 } });
  txt(slide, value, x + 0.2, y + 0.12, w - 0.32, 0.34, 19, C.text, { bold: true });
  txt(slide, label, x + 0.2, y + 0.53, w - 0.3, 0.22, 8.3, C.muted, { bold: true });
}
function card(slide, heading, body, x, y, w, h, accent = C.cyan, num = '') {
  rect(slide, x, y, w, h, C.panel, 3, true);
  if (num) {
    slide.addShape(SH.ellipse, { x: x + 0.18, y: y + 0.18, w: 0.34, h: 0.34, fill: { color: accent, transparency: 7 }, line: { color: accent, transparency: 30 } });
    txt(slide, num, x + 0.18, y + 0.18, 0.34, 0.34, 10, C.bg, { bold: true, align: 'center' });
  } else {
    slide.addShape(SH.ellipse, { x: x + 0.2, y: y + 0.23, w: 0.12, h: 0.12, fill: { color: accent }, line: { transparency: 100 } });
  }
  txt(slide, heading, x + (num ? 0.63 : 0.43), y + 0.15, w - (num ? 0.82 : 0.62), 0.34, 12, C.text, { bold: true });
  txt(slide, body, x + 0.2, y + 0.58, w - 0.4, h - 0.72, 9.2, C.muted, { valign: 'top' });
}
function notes(slide, lines) { slide.addNotes(lines.join('\n\n')); }

// A lightweight, sequential fade transition attached as native PPTX XML after
// generation. It echoes the reference video's cinematic reveal rhythm while
// remaining fully editable in Microsoft PowerPoint.
function addFadeTransitions(fileName) {
  const JSZip = require('jszip');
  const fs = require('fs');
  return JSZip.loadAsync(fs.readFileSync(fileName)).then(async (zip) => {
    const slideFiles = Object.keys(zip.files)
      .filter((key) => /^ppt\/slides\/slide\d+\.xml$/.test(key))
      .sort((a, b) => Number(a.match(/slide(\d+)/)[1]) - Number(b.match(/slide(\d+)/)[1]));
    await Promise.all(slideFiles.map(async (slideFile) => {
      let xml = await zip.file(slideFile).async('string');
      if (!xml.includes('<p:transition')) {
        const transition = '<p:transition advClick="1" advTm="0" spd="med"><p:fade/></p:transition>';
        xml = xml.replace('</p:sld>', `${transition}</p:sld>`);
        zip.file(slideFile, xml);
      }
    }));
    const out = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    fs.writeFileSync(fileName, out);
  });
}

// 01 — Vision
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-01-vision.png');
  s.addShape(SH.rect, { x: 0, y: 0, w: 8.2, h: 7.5, fill: { color: C.bg, transparency: 3 }, line: { transparency: 100 } });
  s.addShape(SH.rect, { x: 7.5, y: 0, w: 5.83, h: 7.5, fill: { color: C.bg, transparency: 78 }, line: { transparency: 100 } });
  pill(s, 'LOCAL-FIRST  •  DETERMINISTIC  •  TRACEABLE', 0.62, 0.56, 3.32, C.green);
  txt(s, 'TRACEFORGE', 0.62, 1.2, 6.2, 0.55, 12, C.cyan, { bold: true, charSpacing: 4.2 });
  txt(s, 'From supplier files\nto trusted catalog data.', 0.59, 1.82, 6.9, 1.55, 34, C.text, { bold: true, valign: 'top' });
  txt(s, 'A browser-local quality workbench for industrial-parts distributors—built to import inconsistent CSV/JSON data, resolve explicit exceptions, and publish evidence-backed records.', 0.63, 3.63, 6.2, 1.03, 15, 'D4DEE9', { valign: 'top' });
  pill(s, 'IMPORT', 0.64, 5.13, 1.15, C.cyan);
  pill(s, 'RESOLVE', 1.94, 5.13, 1.25, C.amber);
  pill(s, 'PUBLISH', 3.34, 5.13, 1.25, C.green);
  txt(s, 'Every correction has a source, a rule, and a reviewer decision.', 0.64, 5.75, 5.8, 0.48, 12.5, C.muted, { italic: true });
  notes(s, [
    'TraceForge reframes supplier onboarding as a controlled data-quality operation rather than a technical demonstration.',
    'The primary promise is operational: a new user can move from a supplier file to a clean export in approximately five minutes for a normal batch.',
    'The product deliberately avoids opaque AI confidence scores. Every operational decision is deterministic and explainable.',
  ]);
}

// 02 — Problem
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-02-problem.png', 0, 0, 5.45, 7.12);
  s.addShape(SH.rect, { x: 3.7, y: 0, w: 2.0, h: 7.12, fill: { color: C.bg, transparency: 25 }, line: { transparency: 100 } });
  title(s, '01 / The real-world problem', 'Supplier catalog data arrives fragmented.', 'Industrial distributors absorb the cost of inconsistent product identity, measurements, and provenance.');
  rect(s, 5.45, 1.86, 7.35, 4.78, C.navy, 0, true, C.border);
  card(s, 'Identity breaks', 'Brand and part number naming varies by supplier, creating duplicates, missed matches, and catalog collisions.', 5.72, 2.13, 3.28, 1.56, C.red);
  card(s, 'Units conflict', 'Weights, lengths, temperatures, and voltages arrive in incompatible formats or unsupported units.', 9.18, 2.13, 3.28, 1.56, C.amber);
  card(s, 'Manual fixes disappear', 'Spreadsheet edits rarely retain the original supplier value, rationale, or accountable reviewer.', 5.72, 3.92, 3.28, 1.56, C.cyan);
  card(s, 'Downstream risk grows', 'Poor data reduces search quality, delays onboarding, and creates order, return, and integration errors.', 9.18, 3.92, 3.28, 1.56, C.green);
  txt(s, 'TraceForge turns this hidden cleanup work into a visible, repeatable quality process.', 5.74, 5.78, 6.7, 0.48, 14, C.text, { bold: true });
  notes(s, [
    'The core problem is not file upload—it is preserving identity and evidence while standardizing heterogeneous supplier information.',
    'A duplicate part can appear different because of punctuation, spaces, casing, or brand aliases. Measurements may be numerically valid but operationally incompatible.',
    'TraceForge focuses on the point where distributors need reliability most: before records enter a PIM, ERP, ecommerce catalog, or search index.',
  ]);
}

// 03 — Workflow
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-03-workflow.png');
  s.addShape(SH.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg, transparency: 52 }, line: { transparency: 100 } });
  title(s, '02 / Guided operation', 'A three-step path from file to publish-ready catalog.', 'The workspace leads with actions and plain language; graph and demo modules remain secondary.');
  const steps = [
    ['1', 'Import + map', 'Preview the file, confirm supplier-column mappings, and keep each raw row with provenance.', C.cyan],
    ['2', 'Validate + review', 'Apply named rules, focus on exceptions, and resolve blockers through an evidence trail.', C.amber],
    ['3', 'Publish + export', 'Approve records with no blockers, search the catalog, and export canonical data or audit evidence.', C.green],
  ];
  steps.forEach((d, i) => card(s, d[1], d[2], 0.7 + i * 4.15, 2.35, 3.78, 2.15, d[3], d[0]));
  s.addShape(SH.line, { x: 4.5, y: 3.42, w: 0.31, h: 0, line: { color: C.cyan, width: 2.2, beginArrowType: 'none', endArrowType: 'triangle' } });
  s.addShape(SH.line, { x: 8.65, y: 3.42, w: 0.31, h: 0, line: { color: C.green, width: 2.2, beginArrowType: 'none', endArrowType: 'triangle' } });
  metric(s, '≤ 5 min', 'DESIGN TARGET FOR A NORMAL FIRST BATCH', 0.7, 5.0, 3.0, C.cyan);
  metric(s, '0', 'OPAQUE OPERATIONAL CONFIDENCE SCORES', 3.95, 5.0, 3.0, C.green);
  metric(s, '100%', 'RAW ROWS RETAINED WITH PROVENANCE', 7.2, 5.0, 3.0, C.amber);
  metric(s, '3', 'EXPORTS: CSV, JSON, AUDIT REPORT', 10.45, 5.0, 2.2, C.cyan);
  notes(s, [
    'The workspace checklist teaches the product through the workflow: import, review, export.',
    'Routes mirror the mental model: Workspace, Imports, Review Queue, Catalog, and Relationships. Advanced demonstrations are explicitly separated.',
    'The five-minute target is a usability goal for a normal, correctly structured batch—not a promise that complex supplier conflicts resolve automatically.',
  ]);
}

// 04 — Ingestion
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-04-ingestion.png', 7.65, 0, 5.68, 7.12);
  s.addShape(SH.rect, { x: 7.2, y: 0, w: 1.2, h: 7.12, fill: { color: C.bg, transparency: 28 }, line: { transparency: 100 } });
  title(s, '03 / Real batch ingestion', 'Parse once. Map explicitly. Preserve the source.', 'CSV and JSON enter through a preview-and-confirm wizard before any batch is committed.');
  const rows = [
    ['Input contract', '.csv or flat-object .json  •  ≤ 10 MB  •  ≤ 10,000 records', C.cyan],
    ['Parser resilience', 'BOMs, quoted commas, multiline values, mixed line endings, Unicode, empty rows, row-specific warnings', C.green],
    ['Mapping control', 'Alias-based suggestions; brand + part_number required; one source column per canonical field', C.amber],
    ['Provenance', 'Raw row + file name + format + row number + import time + SHA-256 file hash', C.cyan],
  ];
  rows.forEach((r, i) => {
    rect(s, 0.62, 1.9 + i * 1.05, 6.75, 0.82, C.panel, 2, true);
    s.addShape(SH.ellipse, { x: 0.85, y: 2.21 + i * 1.05, w: 0.13, h: 0.13, fill: { color: r[2] }, line: { transparency: 100 } });
    txt(s, r[0], 1.12, 2.02 + i * 1.05, 1.72, 0.25, 10.5, C.text, { bold: true });
    txt(s, r[1], 2.84, 1.98 + i * 1.05, 4.15, 0.47, 8.8, C.muted, { valign: 'top' });
  });
  rect(s, 0.62, 6.12, 6.75, 0.62, C.cyan, 85, true, C.cyan);
  txt(s, 'Duplicate protection: identical file hashes are rejected before a second batch is created.', 0.88, 6.27, 6.25, 0.26, 10.2, C.cyan, { bold: true });
  notes(s, [
    'CSV parsing uses Papa Parse worker mode so large files do not block the main interface. JSON must be a top-level array of flat objects.',
    'TraceForge can suggest mappings from normalized header aliases, but the operator must confirm them. This prevents silent schema assumptions.',
    'Every normalized record remains linked to its immutable raw supplier row. SHA-256 duplicate-file detection protects against accidental re-import.',
  ]);
}

// 05 — Rules
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-05-rules.png');
  s.addShape(SH.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg, transparency: 45 }, line: { transparency: 100 } });
  title(s, '04 / Deterministic intelligence', 'Named rules replace fabricated confidence.', 'Normalization preserves supplier values while producing canonical units and a stable product identity.');
  rect(s, 0.6, 1.88, 4.08, 4.72, C.navy, 4, true);
  pill(s, 'CANONICAL IDENTITY', 0.87, 2.12, 1.65, C.cyan);
  txt(s, 'normalize(brand)\n+ normalize(part number)', 0.88, 2.56, 3.43, 0.92, 18, C.text, { bold: true, valign: 'top', fontFace: 'Aptos Mono' });
  txt(s, 'Comparison keys remove spacing and punctuation only for matching. Display values retain meaningful formatting.', 0.88, 3.64, 3.32, 0.72, 10, C.muted, { valign: 'top' });
  pill(s, 'BLOCKING', 0.88, 4.72, 1.06, C.red);
  txt(s, 'Missing identity, malformed part number, unsupported unit, duplicate collision, or conflicting critical value.', 2.08, 4.68, 2.15, 0.64, 8.8, C.muted, { valign: 'top' });
  pill(s, 'WARNING', 0.88, 5.57, 1.06, C.amber);
  txt(s, 'Publishable after correction, acknowledgement, or an explicit keep-supplier-value decision.', 2.08, 5.54, 2.15, 0.58, 8.8, C.muted, { valign: 'top' });
  rect(s, 4.95, 1.88, 7.78, 4.72, C.panel, 2, true);
  txt(s, 'CONVERSION', 5.22, 2.13, 1.35, 0.26, 8, C.steel, { bold: true, charSpacing: 1.2 });
  txt(s, 'ACCEPTED INPUT', 6.72, 2.13, 2.05, 0.26, 8, C.steel, { bold: true, charSpacing: 1.2 });
  txt(s, 'CANONICAL OUTPUT', 9.26, 2.13, 2.42, 0.26, 8, C.steel, { bold: true, charSpacing: 1.2 });
  const conv = [
    ['Weight', 'g  •  kg  •  lb', 'kilograms (kg)'],
    ['Length', 'mm  •  cm  •  m  •  in', 'millimetres (mm)'],
    ['Temperature', '°F  •  °C', 'degrees Celsius (°C)'],
    ['Voltage', 'numeric + AC/DC', 'numeric + designation'],
  ];
  conv.forEach((r, i) => {
    const y = 2.58 + i * 0.78;
    if (i % 2 === 0) s.addShape(SH.rect, { x: 5.14, y: y - 0.08, w: 7.28, h: 0.65, fill: { color: '1A293B', transparency: 12 }, line: { transparency: 100 } });
    txt(s, r[0], 5.24, y, 1.33, 0.32, 11, C.text, { bold: true });
    txt(s, r[1], 6.74, y, 2.18, 0.32, 10, C.muted, { fontFace: 'Aptos Mono' });
    txt(s, r[2], 9.28, y, 2.6, 0.32, 10, C.green, { bold: true });
  });
  txt(s, 'Publishability rule', 5.23, 5.88, 1.72, 0.28, 11, C.cyan, { bold: true });
  txt(s, 'A record becomes publishable only when every blocking issue is resolved.', 6.86, 5.84, 5.18, 0.38, 11.3, C.text, { bold: true });
  notes(s, [
    'TraceForge normalizes whitespace and casing while preserving raw values. Canonical identity is derived from normalized brand and part number.',
    'Measurement conversions are deterministic and inspectable. Unsupported units do not produce guesses; they create blocking issues.',
    'Issues are classified as blocking or warning. There is no opaque confidence metric in the operational workflow.',
  ]);
}

// 06 — Review / Evidence
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-06-review.png', 0, 0, 5.54, 7.12);
  s.addShape(SH.rect, { x: 4.55, y: 0, w: 1.3, h: 7.12, fill: { color: C.bg, transparency: 30 }, line: { transparency: 100 } });
  title(s, '05 / Human review with evidence', 'Every exception ends in an accountable decision.', 'A master-detail queue exposes the original row, normalized value, rule result, and action history.');
  rect(s, 5.52, 1.82, 7.27, 4.95, C.navy, 0, true);
  pill(s, 'SIGNATURE ELEMENT', 5.82, 2.06, 1.56, C.green);
  txt(s, 'Evidence Trail', 5.82, 2.48, 2.36, 0.38, 18, C.text, { bold: true });
  const ev = [
    ['1', 'Supplier value', 'Immutable raw row + source file', C.cyan],
    ['2', 'Normalized value', 'Deterministic correction or manual edit', C.blue],
    ['3', 'Validation result', 'Named rule + severity + message', C.amber],
    ['4', 'Reviewer decision', 'Accepted, edited, ignored, excluded, published', C.green],
  ];
  ev.forEach((e, i) => {
    const x = 5.83 + i * 1.67;
    s.addShape(SH.ellipse, { x, y: 3.06, w: 0.44, h: 0.44, fill: { color: e[3] }, line: { color: C.white, transparency: 65, width: 0.6 } });
    txt(s, e[0], x, 3.06, 0.44, 0.44, 11, C.bg, { bold: true, align: 'center' });
    if (i < 3) s.addShape(SH.line, { x: x + 0.47, y: 3.28, w: 1.17, h: 0, line: { color: C.border, width: 1.3, endArrowType: 'triangle' } });
    txt(s, e[1], x - 0.13, 3.65, 1.48, 0.36, 9.3, C.text, { bold: true, align: 'center' });
    txt(s, e[2], x - 0.13, 4.08, 1.48, 0.68, 7.8, C.muted, { align: 'center', valign: 'top' });
  });
  rect(s, 5.82, 5.02, 6.62, 0.59, C.panel, 0, true);
  txt(s, 'Reviewer actions', 6.05, 5.17, 1.15, 0.24, 9, C.steel, { bold: true });
  txt(s, 'Accept suggestion  •  Edit manually  •  Keep warning  •  Exclude record', 7.27, 5.12, 4.83, 0.32, 9.3, C.text, { bold: true });
  rect(s, 5.82, 5.83, 6.62, 0.59, C.green, 84, true, C.green);
  txt(s, 'Audit event = entity + action + before/after + actor + timestamp', 6.03, 5.98, 5.97, 0.24, 10.3, C.green, { bold: true });
  notes(s, [
    'The Review Queue is optimized for exceptions, with filters for severity, rule, batch, brand, and resolution status.',
    'Safe, identical warning corrections can be accepted in bulk. Record-level collisions cannot be silently changed; the user must exclude or correct the identity.',
    'Every action writes an audit event containing the previous value, new value, action, actor label, and timestamp.',
  ]);
}

// 07 — Catalog and graph
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-07-catalog.png');
  s.addShape(SH.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg, transparency: 38 }, line: { transparency: 100 } });
  title(s, '06 / Trusted output', 'One catalog, multiple evidence-backed views.', 'Approved records become searchable assets; relationships are generated from real catalog state.');
  rect(s, 0.62, 1.9, 4.0, 4.78, C.navy, 2, true);
  txt(s, 'CANONICAL CATALOG', 0.9, 2.18, 2.6, 0.28, 9, C.cyan, { bold: true, charSpacing: 1.3 });
  const bullets = [
    'Search by brand, part number, or description',
    'Filter by brand, category, and readiness',
    'Inspect normalized attributes + provenance',
    'Publish only records with zero blockers',
    'Export canonical CSV, JSON, or audit CSV',
  ];
  bullets.forEach((b, i) => {
    s.addShape(SH.ellipse, { x: 0.91, y: 2.81 + i * 0.58, w: 0.12, h: 0.12, fill: { color: i === 3 ? C.green : C.cyan }, line: { transparency: 100 } });
    txt(s, b, 1.18, 2.72 + i * 0.58, 3.05, 0.32, 10.2, C.text, { bold: i === 3 });
  });
  metric(s, 'CSV', 'CLEAN CANONICAL DATA', 0.9, 5.82, 1.03, C.cyan);
  metric(s, 'JSON', 'SYSTEM-FRIENDLY DATA', 2.03, 5.82, 1.03, C.green);
  metric(s, 'AUDIT', 'VALIDATION EVIDENCE', 3.16, 5.82, 1.12, C.amber);
  rect(s, 4.9, 1.9, 7.8, 4.78, C.panel, 10, true);
  txt(s, 'LIVE RELATIONSHIPS', 5.18, 2.18, 2.6, 0.28, 9, C.green, { bold: true, charSpacing: 1.3 });
  const nodes = [
    [8.55, 3.72, 1.35, 0.58, 'PRODUCT', C.cyan],
    [5.42, 2.85, 1.42, 0.52, 'BRAND', C.green],
    [5.32, 4.82, 1.63, 0.52, 'CATEGORY', C.amber],
    [10.58, 2.62, 1.7, 0.52, 'IMPORT BATCH', C.blue],
    [10.42, 4.96, 1.84, 0.52, 'SPECIFICATION', C.green],
  ];
  [[6.83,3.11,1.72,0.76],[6.92,5.03,1.63,-0.98],[9.9,3.72,0.78,-0.74],[9.9,4.02,0.66,1.16]].forEach(l => s.addShape(SH.line, { x:l[0], y:l[1], w:l[2], h:l[3], line:{color:C.border,width:1.7,endArrowType:'triangle'} }));
  nodes.forEach(n => { rect(s,n[0],n[1],n[2],n[3],n[5],78,true,n[5]); txt(s,n[4],n[0],n[1]+0.05,n[2],n[3]-0.1,8.8,n[5],{bold:true,align:'center'}); });
  txt(s, 'made by', 7.18, 2.96, 0.85, 0.22, 7.5, C.muted, { italic: true, align: 'center' });
  txt(s, 'categorized under', 7.11, 4.69, 1.18, 0.22, 7.5, C.muted, { italic: true, align: 'center' });
  txt(s, 'sourced from', 10.07, 2.96, 0.98, 0.22, 7.5, C.muted, { italic: true, align: 'center' });
  txt(s, 'has attribute', 10.06, 4.71, 0.98, 0.22, 7.5, C.muted, { italic: true, align: 'center' });
  notes(s, [
    'The catalog is the operational source of truth for this local pilot. Search and filters work against the actual IndexedDB state.',
    'Catalog exports include normalized product fields and source provenance. The audit report captures validations and reviewer actions.',
    'The Relationships view is secondary by design and derives Product-to-Brand, Category, Import Batch, and Specification edges from published records rather than mock nodes.',
  ]);
}

// 08 — Reliability
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-08-reliability.png');
  s.addShape(SH.rect, { x: 0, y: 0, w: 7.25, h: 7.5, fill: { color: C.bg, transparency: 8 }, line: { transparency: 100 } });
  title(s, '07 / Persistence and recovery', 'Local-first does not mean fragile.', 'Versioned IndexedDB stores, atomic writes, and recovery drafts protect work through refreshes and interruptions.');
  const items = [
    ['Versioned stores', 'batches, rawRows, records, issues, audits, settings, recovery drafts, local member profile', C.cyan],
    ['Atomic imports', 'Batch metadata, source rows, normalized records, issues, and audit events commit in one transaction.', C.green],
    ['Recovery drafts', 'Unfinished import progress and review edits are restored after refresh before the final decision is committed.', C.amber],
    ['Persistent storage', 'The browser is asked to retain workspace storage; reset remains explicit and confirmed.', C.cyan],
  ];
  items.forEach((r, i) => card(s, r[0], r[1], 0.65, 1.9 + i * 1.05, 5.9, 0.86, r[2]));
  rect(s, 0.65, 6.12, 5.9, 0.59, C.green, 84, true, C.green);
  txt(s, 'Failure rule: incomplete transactions roll back; committed records survive refresh or power loss.', 0.9, 6.26, 5.42, 0.28, 10.1, C.green, { bold: true });
  rect(s, 8.68, 4.9, 3.8, 1.2, C.navy, 8, true);
  txt(s, 'Browser-local boundary', 8.96, 5.12, 3.1, 0.27, 11.5, C.text, { bold: true });
  txt(s, 'Data remains on this browser profile unless exported or the workspace is reset.', 8.96, 5.5, 3.08, 0.42, 9.3, C.muted, { valign: 'top' });
  notes(s, [
    'IndexedDB provides durable browser-local persistence. TraceForge opens versioned stores for operational data, settings, recovery drafts, and local member access.',
    'Imports are transactional: either the batch, raw rows, records, issues, and audit events all commit, or none of them do.',
    'Draft recovery protects unfinished mapping and review input. Committed transactions survive refresh and normal power interruption, subject to the browser profile and device storage remaining intact.',
  ]);
}

// 09 — Security
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-09-security.png', 6.88, 0, 6.45, 7.12);
  s.addShape(SH.rect, { x: 6.25, y: 0, w: 1.5, h: 7.12, fill: { color: C.bg, transparency: 20 }, line: { transparency: 100 } });
  title(s, '08 / Access and security boundary', 'No default account. No bundled secret. No cloud dependency.', 'A device-local owner gate protects the pilot without pretending to be production authorization.');
  rect(s, 0.62, 1.86, 5.98, 4.91, C.navy, 0, true);
  const security = [
    ['First-run owner', 'The first user creates the local owner profile and a passphrase of at least 12 characters.', C.cyan],
    ['Verifier, not password', 'A salted PBKDF2-derived verifier is stored; the passphrase itself is never retained.', C.green],
    ['Memory-only unlock', 'Refreshing the application locks the workspace and requires the owner to unlock again.', C.amber],
    ['Explicit boundary', 'This prevents casual access on one browser profile; multi-user production auth requires a backend.', C.red],
  ];
  security.forEach((r, i) => card(s, r[0], r[1], 0.9, 2.12 + i * 1.03, 5.42, 0.83, r[2]));
  pill(s, 'ZERO DEFAULT CREDENTIALS', 0.91, 6.28, 2.0, C.green);
  txt(s, 'No password, API key, token, or recovery phrase is shipped with the project.', 3.05, 6.27, 3.05, 0.28, 9.2, C.text, { bold: true });
  rect(s, 8.52, 5.25, 3.7, 0.93, C.panel, 10, true);
  txt(s, 'Production evolution', 8.78, 5.4, 3.1, 0.26, 10.8, C.cyan, { bold: true });
  txt(s, 'Server identity  •  roles  •  audit integrity  •  encrypted backups', 8.78, 5.73, 3.1, 0.23, 8.4, C.muted, { bold: true });
  notes(s, [
    'TraceForge has no default login, example credential, hard-coded bypass, recovery phrase, or application secret.',
    'During enrollment, Web Crypto derives a 256-bit PBKDF2 verifier using a random salt. Only the verifier and salt are stored.',
    'The unlocked state lives in application memory. This is an appropriate casual-access boundary for a single-user local pilot, not a substitute for server-enforced production authorization.',
  ]);
}

// 10 — Architecture
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-10-architecture.png');
  s.addShape(SH.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg, transparency: 46 }, line: { transparency: 100 } });
  title(s, '09 / System architecture', 'A layered browser application with an explicit demo boundary.', 'Operational records never mix with Advanced mock data; every layer remains replaceable as the pilot grows.');
  const layers = [
    ['EXPERIENCE', 'Welcome gate  •  Member gate  •  Workbench shell  •  Accessible responsive navigation', 1.0, 2.0, 11.3, 0.74, C.cyan],
    ['OPERATIONAL UI', 'Workspace  →  Imports  →  Review Queue  →  Catalog  →  Relationships', 1.0, 3.03, 11.3, 0.74, C.blue],
    ['DOMAIN SERVICES', 'Papa Parse + mapping  •  normalization + validation  •  publication + exports  •  SHA-256 hashing', 1.0, 4.06, 11.3, 0.74, C.green],
    ['LOCAL DATA', 'IndexedDB: batches  •  raw rows  •  records  •  issues  •  audits  •  settings  •  recovery drafts', 1.0, 5.09, 8.38, 0.74, C.amber],
    ['ADVANCED / DEMO', 'Pipeline  •  OCR  •  Copilot  •  API sandbox  •  architecture demos', 9.68, 5.09, 2.62, 0.74, C.red],
  ];
  layers.forEach(l => {
    rect(s, l[2], l[3], l[4], l[5], C.panel, 1, true);
    s.addShape(SH.rect, { x: l[2], y: l[3], w: 0.08, h: l[5], fill: { color: l[6] }, line: { transparency: 100 } });
    txt(s, l[0], l[2] + 0.28, l[3] + 0.12, 1.45, 0.25, 8.3, l[6], { bold: true, charSpacing: 1.1 });
    txt(s, l[1], l[2] + 1.78, l[3] + 0.1, l[4] - 2.08, 0.34, 10.1, C.text, { bold: true });
  });
  [2.78,3.81,4.84].forEach(y => s.addShape(SH.line, { x: 6.63, y, w: 0, h: 0.22, line: { color: C.steel, width: 1.2, endArrowType: 'triangle' } }));
  rect(s, 1.0, 6.17, 11.3, 0.46, C.cyan, 87, true, C.cyan);
  txt(s, 'Migration path: swap local persistence and access gates for backend services without rewriting the operational workflow.', 1.3, 6.27, 10.7, 0.23, 9.5, C.cyan, { bold: true, align: 'center' });
  notes(s, [
    'TraceForge is a React and TypeScript application built with Vite. The shell and routes define a clear operational workflow.',
    'Domain services isolate parsing, deterministic validation, persistence, and exports. This makes the local database and access gate replaceable when a backend is introduced.',
    'Advanced demonstrations are visibly labeled and stored outside the operational data flow so mock content cannot contaminate catalog records.',
  ]);
}

// 11 — Roadmap and value
{
  const s = pptx.addSlide('TRACEFORGE');
  image(s, 'slide-11-roadmap.png');
  s.addShape(SH.rect, { x: 0, y: 0, w: 7.75, h: 7.5, fill: { color: C.bg, transparency: 5 }, line: { transparency: 100 } });
  title(s, '10 / Value and evolution', 'Prove catalog trust locally—then scale the operating model.', 'TraceForge turns cleanup effort into reusable catalog quality, traceability, and safer downstream integration.');
  rect(s, 0.62, 1.9, 6.25, 2.0, C.navy, 0, true);
  txt(s, 'VALUE CREATED', 0.9, 2.15, 1.6, 0.25, 8.5, C.green, { bold: true, charSpacing: 1.4 });
  const value = [
    ['Faster onboarding', 'Guided mapping and deterministic correction reduce spreadsheet rework.'],
    ['Safer publication', 'Blocking issues stop unreliable records before export.'],
    ['Auditable decisions', 'Raw values, rules, reviewers, and timestamps stay connected.'],
  ];
  value.forEach((v, i) => {
    txt(s, v[0], 0.9 + i * 1.93, 2.65, 1.62, 0.31, 10.6, C.text, { bold: true });
    txt(s, v[1], 0.9 + i * 1.93, 3.04, 1.62, 0.52, 8.3, C.muted, { valign: 'top' });
  });
  txt(s, 'ROADMAP', 0.9, 4.32, 1.2, 0.25, 8.5, C.cyan, { bold: true, charSpacing: 1.4 });
  const road = [
    ['NOW', 'Local pilot', 'CSV/JSON → review → publish → export', C.green],
    ['NEXT', 'Team service', 'Backend identity, roles, shared catalog, encrypted backup', C.cyan],
    ['LATER', 'Connected quality', 'PIM/ERP connectors, supplier portals, policy analytics', C.amber],
  ];
  road.forEach((r, i) => {
    const y = 4.77 + i * 0.61;
    pill(s, r[0], 0.9, y, 0.72, r[3]);
    txt(s, r[1], 1.8, y + 0.01, 1.5, 0.27, 10, C.text, { bold: true });
    txt(s, r[2], 3.25, y + 0.01, 3.25, 0.27, 8.6, C.muted, { bold: true });
  });
  rect(s, 8.52, 4.75, 3.92, 1.29, C.panel, 6, true);
  txt(s, 'TRUSTED DATA IS THE PRODUCT.', 8.8, 5.02, 3.34, 0.35, 13.2, C.text, { bold: true, align: 'center' });
  txt(s, 'TraceForge makes the path to it visible.', 8.8, 5.5, 3.34, 0.25, 9.6, C.green, { bold: true, align: 'center' });
  notes(s, [
    'The immediate value is operational: faster supplier onboarding, safer publication, and a defensible audit trail.',
    'The local pilot validates workflow and data rules before an organization invests in shared infrastructure or integrations.',
    'The next production step is a backend service with identity, roles, shared storage, audit integrity, encrypted backup, and PIM or ERP connectors.',
  ]);
}

const outFile = path.join(__dirname, 'TraceForge-Cinematic-Story-Deck.pptx');
pptx.writeFile({ fileName: outFile }).then(() => addFadeTransitions(outFile));
