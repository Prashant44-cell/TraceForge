# TraceForge

**Turn supplier files into trusted catalog data.**

TraceForge is a browser-local catalog-quality workbench for industrial-parts distributors. It imports supplier CSV/JSON files, normalizes product data with named deterministic rules, highlights exceptions for review, and exports a clean, traceable catalog.

![TraceForge welcome experience](docs/screenshots/welcome.png)

![TraceForge workspace visual](public/media/traceforge-workspace-3d.png)

## Why TraceForge

Supplier catalogs often contain inconsistent brands, part numbers, units, and duplicate records. TraceForge makes that cleanup work visible and repeatable—without opaque confidence scores or a cloud dependency.

```text
Import supplier file → Confirm mappings → Resolve exceptions → Publish → Export trusted catalog
```

## What it does

- Imports CSV and flat-object JSON files up to 10 MB / 10,000 records
- Suggests column mappings while requiring confirmation for `brand` and `part_number`
- Preserves raw supplier rows, file details, row numbers, and file hashes
- Normalizes weight, length, temperature, voltage, casing, and whitespace
- Detects missing fields, invalid units, duplicate products, catalog collisions, and conflicting values
- Separates blocking issues from warnings in a focused review queue
- Records reviewer decisions in an auditable Evidence Trail
- Publishes approved records to a searchable local catalog
- Exports canonical CSV, canonical JSON, and validation/audit CSV
- Builds a relationship graph from real catalog records

## Product experience

TraceForge opens with a cinematic welcome experience, then guides users through the operational workspace:

1. **Imports** — upload, preview, map, and validate supplier data.
2. **Review Queue** — inspect raw values, apply deterministic suggestions, edit, exclude, or acknowledge warnings.
3. **Catalog** — search approved products and export clean data.
4. **Relationships** — inspect product, brand, category, source batch, and specification connections.

Advanced screens are retained as clearly marked **Demo data** concepts and do not mix with operational catalog records.

## Run locally

```bash
git clone https://github.com/Prashant44-cell/TraceForge.git
cd TraceForge
npm install
npm run dev
```

Open the URL shown in the terminal, usually `http://localhost:5173`.

### Verification

```bash
npm test
npm run lint
npm run build
```

## Technology

React, TypeScript, Vite, IndexedDB (`idb`), Papa Parse, Tailwind CSS, Lucide icons, Vitest, and React Testing Library.

## Local-first data handling

TraceForge stores operational data in the browser through IndexedDB. Imports, raw rows, records, validation issues, audit events, and recovery drafts persist across refreshes. Critical writes are transactional: incomplete imports do not create partial catalog state.

There are no bundled credentials, API keys, passwords, or cloud services required for the local pilot.

## Current scope

This is a single-user, browser-local pilot. CSV and JSON are the real ingestion formats; OCR, Copilot, API sandbox, supplier monitoring, and legacy graph screens remain demonstration modules.

For the complete project narrative and presentation assets, see [the cinematic TraceForge deck](presentation/TraceForge-Cinematic-Story-Deck.pptx).
