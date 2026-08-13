# TraceForge Supplier Catalog Quality Workbench

TraceForge is a browser-local catalog quality workbench for industrial-parts distributors. It turns inconsistent supplier CSV and JSON files into normalized, reviewable, traceable catalog records using deterministic validation rules.

The operational workflow is designed around one practical outcome:

> Import supplier data, resolve clear exceptions, and export a trusted catalog.

TraceForge is currently a single-user local pilot. It does not require a server, cloud account, external API, or database installation.

## Contents

- [Core workflow](#core-workflow)
- [Key capabilities](#key-capabilities)
- [Quick start](#quick-start)
- [First-run access](#first-run-access)
- [Import requirements](#import-requirements)
- [Column mapping](#column-mapping)
- [Normalization rules](#normalization-rules)
- [Validation and issue severity](#validation-and-issue-severity)
- [Review queue](#review-queue)
- [Catalog and exports](#catalog-and-exports)
- [Relationships graph](#relationships-graph)
- [Persistence and recovery](#persistence-and-recovery)
- [Welcome experience](#welcome-experience)
- [Appearance and accessibility](#appearance-and-accessibility)
- [Routes](#routes)
- [Architecture](#architecture)
- [Data model](#data-model)
- [Local storage schema](#local-storage-schema)
- [Security boundary](#security-boundary)
- [Advanced demonstrations](#advanced-demonstrations)
- [Testing and verification](#testing-and-verification)
- [Project structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Current limitations](#current-limitations)
- [Production evolution](#production-evolution)

## Core workflow

1. Open TraceForge and enter the local member workspace.
2. Import a supplier `.csv` or `.json` file.
3. Review the parsed file preview.
4. Confirm supplier-column mappings.
5. Run deterministic normalization and validation.
6. Resolve blocking issues and optionally acknowledge warnings.
7. Publish records that have no unresolved blockers.
8. Search the canonical catalog and inspect provenance.
9. Export clean catalog data or a validation/audit report.

The operational workflow does not generate an opaque AI confidence score. Every issue is tied to a named rule, severity, supplier value, normalized value, and reviewer decision.

## Key capabilities

### Operational features

- CSV and flat-object JSON ingestion
- File-size and row-count enforcement
- SHA-256 duplicate-file detection
- Automatic header-mapping suggestions
- Required-field mapping enforcement
- Raw supplier-row preservation
- Industrial unit normalization
- Duplicate and collision detection
- Blocking and warning issue classification
- Master-detail exception review
- Manual corrections and suggested corrections
- Record exclusion and warning acknowledgement
- Transactional publication
- Searchable canonical catalog
- CSV and JSON catalog exports
- Audit and validation report export
- Provenance-based relationships graph
- IndexedDB persistence
- Unfinished import and review-draft recovery
- Local owner profile and device-local access gate
- System, Light, and Dark appearance modes
- Responsive sidebar and mobile navigation drawer

### Design characteristics

- Dark industrial control-room visual language
- Optional light industrial workbench theme
- Workspace-only 3D product-intelligence background
- Locally bundled Fira Sans and Fira Code fonts
- Status icons and labels in addition to color
- Reduced-motion support
- Keyboard focus visibility
- Semantic headings and screen-reader status announcements

## Quick start

### Requirements

- A current Node.js LTS release
- npm
- A modern browser with IndexedDB and Web Crypto support

### Install and start development mode

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally:

```text
http://localhost:5173
```

### Create and preview a production build

```bash
npm run build
npm run preview
```

The preview server normally uses:

```text
http://localhost:4173
```

### Available npm commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create the production bundle |
| `npm run preview` | Serve the production bundle locally |
| `npm test` | Run the Vitest test suite once |
| `npm run lint` | Run Oxlint |

## First-run access

On the first visit, TraceForge asks the user to create the single local workspace owner.

The profile can contain:

- Full name
- Work email
- Company
- Job title
- Department
- Phone
- Location
- Time zone
- Fixed local role: Workspace owner

The owner creates a local passphrase during enrollment. TraceForge has:

- No default login
- No bundled account
- No example credential
- No hard-coded bypass
- No recovery phrase
- No application secret required for local operation

The passphrase itself is not stored. TraceForge stores a salted PBKDF2-derived verifier in IndexedDB. The unlocked state exists only in application memory, so a full refresh locks the workspace again after the welcome experience.

This access gate protects against casual access on the same browser profile. It is not server-enforced authentication and must not be treated as a production authorization system.

## Import requirements

### Supported file types

| Format | Requirements |
| --- | --- |
| CSV | Header row followed by supplier records |
| JSON | An array of flat objects |

### Limits

- Maximum file size: **10 MB**
- Maximum records: **10,000**
- Nested JSON objects and arrays are not accepted
- Empty files are rejected
- Unsupported file extensions are rejected

### Parser behavior

CSV parsing uses Papa Parse in worker mode and supports:

- UTF-8 and Unicode content
- Byte-order mark removal
- Quoted commas
- Quoted multiline values
- Mixed line endings
- Greedy empty-line removal
- Row-specific parser warnings

JSON parsing requires a top-level array. Values are converted to strings and trimmed. Nested values are rejected because the pilot schema is intentionally flat.

### Duplicate import protection

TraceForge computes a SHA-256 digest from the selected file. If the exact file already exists in the local workspace, the import is rejected before a second batch is created.

## Column mapping

TraceForge suggests canonical-field mappings from normalized supplier headers. The user must confirm the mapping before validation.

### Canonical fields

| Field | Requirement | Example aliases |
| --- | --- | --- |
| `brand` | Required | brand, manufacturer, make, mfr |
| `part_number` | Required | part number, model, MPN, SKU |
| `description` | Recommended | description, product name, title |
| `category` | Recommended | category, class, family |
| `weight` | Optional | weight, mass, net weight |
| `length` | Optional | length, product length, overall length |
| `temperature` | Optional | temperature, operating temperature |
| `voltage` | Optional | voltage, nominal voltage, rated voltage |

Mapping rules:

- Brand and part number must be mapped before import.
- One supplier column maps to at most one canonical field.
- One canonical field cannot be assigned to multiple supplier columns.
- Unneeded supplier columns may be ignored.
- The original supplier row is still retained as provenance after import.

## Normalization rules

TraceForge keeps the original value and creates a normalized value where a deterministic rule applies.

### Text and identity

- Leading and trailing whitespace is removed.
- Repeated internal whitespace is compacted.
- Brand casing is normalized for display.
- Part numbers are normalized to uppercase for display.
- Canonical identity is derived from normalized brand and part number.
- Punctuation and spaces are removed only from the identity comparison key, not from the displayed part number.

### Measurements

| Domain | Accepted input | Canonical output |
| --- | --- | --- |
| Weight | g, kg, lb, lbs, pound, pounds | kg |
| Length | mm, cm, m, in, inch, inches | mm |
| Temperature | °F, F, °C, C | °C |
| Voltage | V or volt, optionally AC or DC | numeric V with AC/DC designation |

Values are rounded to a maximum of three decimal places and unnecessary trailing zeroes are removed.

Examples:

| Supplier value | Canonical value |
| --- | --- |
| `850 g` | `0.85 kg` |
| `2.2 lb` | `0.998 kg` |
| `4 in` | `101.6 mm` |
| `140 F` | `60 °C` |
| `24V DC` | `24 V DC` |

## Validation and issue severity

Every validation issue has:

- Field
- Rule code
- Severity
- Human-readable message
- Raw supplier value
- Normalized value when available
- Deterministic suggestion when available
- Resolution state
- Creation and resolution timestamps

### Rule codes

| Rule | Severity | Meaning |
| --- | --- | --- |
| `missing_required` | Blocking | Brand or part number is empty |
| `malformed_part_number` | Blocking | Part number is too short or contains unsupported characters |
| `unsupported_unit` | Blocking | A measurement cannot be deterministically normalized |
| `duplicate_in_batch` | Blocking | Canonical identity occurs more than once in the imported file |
| `catalog_collision` | Blocking | Canonical identity already exists in the local catalog |
| `conflicting_value` | Warning or blocking | A safe normalization is available, or duplicate identities contain contradictory specifications |

### Severity behavior

- **Blocking:** The record cannot be published until the issue is corrected or the record is excluded.
- **Warning:** The record may be published after the warning is accepted, ignored, or resolved.

A record becomes publishable only when it has no open blocking issues.

## Review queue

The Review Queue uses a master-detail layout.

### Filters

- Free-text product or issue search
- Severity
- Issue type
- Supplier batch
- Brand

### Evidence Trail

Each selected issue displays the product-specific evidence chain:

```text
supplier value → normalized value → validation result → reviewer decision
```

### Reviewer actions

- Accept a deterministic suggestion
- Enter and save a manual canonical value
- Keep the supplier value for a warning
- Exclude the complete record
- Bulk-accept eligible safe normalizations

Each committed decision writes an audit event containing the action, field, previous value, new value, actor label, and timestamp.

Unsubmitted manual edits are autosaved as recovery drafts. Returning to the issue after a refresh restores the unfinished value.

## Catalog and exports

Published records appear in the local canonical catalog.

### Catalog capabilities

- Search by product information
- Filter by brand
- Filter by category
- Filter by readiness/publication state
- Paginated results
- Record details
- Normalized specifications
- Supplier provenance
- Import metadata
- Audit events

### Export formats

| Export | Filename | Contents |
| --- | --- | --- |
| Canonical CSV | `traceforge-canonical-catalog.csv` | Published records in a flat canonical schema |
| Canonical JSON | `traceforge-canonical-catalog.json` | Published records as formatted JSON |
| Validation/audit CSV | `traceforge-validation-audit.csv` | Audit events and unresolved validation issues |

Catalog exports include normalized product fields, source filename, source row, and publication timestamp.

Downloadable starter files are available as:

- `traceforge-sample.csv`
- `traceforge-sample.json`

Samples are downloaded only when requested and are never silently inserted into the real workspace.

## Relationships graph

The Relationships page builds its graph from real local catalog state.

Supported relationships include:

- Product → made by → Brand
- Product → categorized under → Category
- Product → sourced from → Import batch
- Product → has attribute → Specification

The graph is secondary to the operational workflow and provides an empty state when no catalog records are available.

## Persistence and recovery

TraceForge uses IndexedDB through `idb`.

### Persisted data

- Import batches
- Immutable raw supplier rows
- Canonical records
- Validation issues
- Audit events
- Workspace preferences
- Theme and sidebar state
- Local owner profile
- Derived member verifier
- Import and review recovery drafts

### Transaction guarantees

Critical catalog writes use atomic read/write transactions with strict durability where supported.

This means:

- A complete import batch is committed together.
- A failed import does not leave a partial catalog.
- Issue, record, audit, and batch updates commit as one decision.
- Publication updates records and audit history transactionally.

### Recovery behavior

- Parsed import previews and column mappings are autosaved.
- An unfinished import is restored when the import wizard reopens.
- Manual review values are autosaved before submission.
- Profile fields autosave after valid edits.
- The browser is asked to grant persistent storage where supported.

During a sudden power loss, already completed IndexedDB transactions remain intact. Keystrokes entered inside the small debounce interval before an autosave may not yet be committed.

## Welcome experience

The welcome page:

- Appears after every full page load or refresh
- Preserves the originally requested deep link
- Does not replay during normal in-app navigation
- Uses a local muted looping video
- Provides Enter and Skip actions immediately
- Includes pause/play control
- Respects reduced-motion preferences
- Falls back to a styled static background if video loading fails

After leaving the welcome page, TraceForge returns to the requested route using history replacement.

## Appearance and accessibility

### Theme modes

- **System:** follows the operating-system light/dark preference
- **Light:** paper-white industrial workbench
- **Dark:** cinematic navy control-room workspace

The selected appearance is persisted and applied to operational and Advanced/Demo routes.

### Workspace artwork

The main Workspace route includes a low-contrast 3D product-intelligence illustration. It is decorative, pointer-transparent, responsive, and reduced further in Light mode. Other routes do not use the artwork.

### Accessibility implementation

- Semantic page headings
- Visible keyboard focus
- Skip-to-content link
- Labelled fields and controls
- Screen-reader status and error announcements
- Focus trapping in the mobile navigation drawer
- Escape-key drawer dismissal
- 44-pixel mobile interaction targets where applicable
- Icons plus text for status communication
- Reduced-motion handling
- Locally bundled fonts to avoid external font requests

## Routes

### Operational routes

| Route | Purpose |
| --- | --- |
| `/welcome` | Cinematic welcome experience |
| `/` | Guided Workspace overview |
| `/imports` | Import history |
| `/imports/new` | Upload, preview, and mapping wizard |
| `/imports/:batchId` | Batch results, issues, and publication |
| `/review` | Exception Review Queue |
| `/catalog` | Published canonical catalog and exports |
| `/relationships` | Live catalog relationship graph |
| `/profile` | Local owner details |
| `/settings` | Theme, passphrase, access boundary, and reset controls |

### Advanced/Demo routes

| Route | Demonstration |
| --- | --- |
| `/advanced/pipeline` | Simulated enrichment pipeline |
| `/advanced/ocr` | Document/OCR viewer |
| `/advanced/catalog` | Legacy enriched catalog |
| `/advanced/graph` | Legacy knowledge graph |
| `/advanced/review` | HITL review studio |
| `/advanced/api` | Publishing API sandbox |
| `/advanced/monitoring` | Supplier monitoring concept |
| `/advanced/architecture` | System architecture diagram |
| `/advanced/usecases` | Use-case diagram |
| `/advanced/roadmap` | MVP roadmap |

Unknown routes redirect to the Workspace.

## Architecture

```text
Browser
├── React application
│   ├── Welcome gate
│   ├── Local member gate
│   ├── Workbench shell and routing
│   ├── Import and mapping workflow
│   ├── Validation and review workflow
│   ├── Catalog and exports
│   └── Relationships and Advanced demos
├── Deterministic domain layer
│   ├── Papa Parse ingestion
│   ├── Header alias matching
│   ├── Unit normalization
│   ├── Validation rules
│   └── CSV/JSON export formatting
└── IndexedDB persistence
    ├── Operational records
    ├── Provenance and audit history
    ├── Workspace settings
    ├── Local member data
    └── Recovery drafts
```

### Primary technologies

| Technology | Role |
| --- | --- |
| React | User interface |
| React Router | Browser-history-aware routing |
| TypeScript | Type-safe application and domain model |
| Vite | Development and production build tooling |
| IndexedDB + idb | Browser-local persistence and transactions |
| Papa Parse | CSV parsing and CSV generation |
| Lucide React | Interface icons |
| Tailwind CSS | Utility styling |
| Vitest | Unit and component tests |
| React Testing Library | User-focused component testing |
| fake-indexeddb | IndexedDB test environment |
| Oxlint | Static linting |

## Data model

### ImportBatch

Stores source metadata, mappings, counts, timestamps, file hash, lifecycle status, and publication totals.

Lifecycle:

```text
draft → mapping → validating → needs_review | ready → published
                                  ↘ failed
```

The current browser workflow commits successfully validated batches directly into `needs_review` or `ready`.

### ColumnMapping

Connects one supplier header to one canonical TraceForge field.

### RawSupplierRow

Stores the immutable source row, row number, batch association, and import timestamp.

### CatalogRecord

Stores canonical identity, normalized fields, measurements, source provenance, lifecycle state, and publication timestamp.

Record states:

- `needs_review`
- `ready`
- `published`
- `excluded`

### ValidationIssue

Stores rule code, field, severity, message, raw value, optional normalized value and suggestion, resolution status, and timestamps.

### AuditEvent

Stores the decision action, entity references, field, before/after values, actor label, and timestamp.

### WorkspaceSettings

Stores checklist dismissal, sidebar state, and theme preference.

### MemberProfile

Stores the single local owner’s non-secret profile fields and timestamps.

### RecoveryDraft

Stores unfinished import or review state so the workflow can resume after refresh or interruption.

## Local storage schema

The IndexedDB database is versioned and currently contains stores for:

- `batches`
- `rawRows`
- `records`
- `issues`
- `audits`
- `settings`
- `memberProfiles`
- `memberCredentials`
- `recoveryDrafts`

Some internal browser-storage identifiers retain their pre-TraceForge names to preserve existing local workspaces during the product rename. These identifiers are compatibility details and are not credentials or secrets.

## Security boundary

### What the local pilot does

- Derives a salted verifier using Web Crypto PBKDF2
- Avoids storing the clear-text passphrase
- Keeps unlocked state in memory
- Applies a failed-attempt cooldown
- Supports passphrase change
- Separates catalog reset from complete owner/workspace removal
- Requires explicit confirmation for destructive actions

### What the local pilot does not do

- It does not provide server-side authentication.
- It does not enforce authorization outside the browser UI.
- It does not provide cloud synchronization.
- It does not provide multi-user access control.
- It does not provide account recovery.
- It does not protect against a person with browser profile or developer-tools access.

### Credentials and secrets policy

This repository contains no working credentials, private keys, access tokens, default passphrases, or production secrets. Local operation requires none.

Do not add secrets to:

- Source files
- README examples
- Test fixtures
- Browser storage
- Git history
- Demo API snippets

If future integrations need confidential configuration, provide it at runtime through an appropriate secret-management system and enforce access on a trusted server. Do not rely on client-side environment variables for confidential authorization values.

## Reset behavior

### Reset catalog data

The header reset action removes:

- Imports
- Raw supplier rows
- Canonical records
- Issues
- Audit history
- Recovery drafts

It preserves:

- Local owner profile
- Local access verifier
- Theme preference
- Sidebar and workspace settings

### Remove everything

Settings contains a separately confirmed destructive action that removes the complete local workspace, including owner data and preferences.

Neither operation is recoverable unless the user has exported the relevant catalog or audit files.

## Advanced demonstrations

Advanced modules are retained as product concepts and technical demonstrations. They use mock data, are marked **Demo data**, and never mix with operational imports.

The following are simulated:

- Automated enrichment pipeline
- OCR inspection
- AI Copilot
- Publishing API sandbox
- Supplier monitoring
- Legacy HITL review
- Legacy enriched catalog and graph
- Architecture, use cases, and roadmap

The API sandbox does not call a live TraceForge service and requires no working token or secret.

## Testing and verification

Run the complete verification sequence:

```bash
npm test
npm run lint
npm run build
```

### Test coverage

The current suite covers:

- CSV parsing
- BOM handling
- Quoted and multiline values
- JSON shape validation
- File hashing
- Header alias matching
- Unit conversion
- Missing-field validation
- Unsupported units
- Malformed part numbers
- Duplicate and conflict detection
- Transactional imports
- Duplicate-file prevention
- Issue correction and publication
- Audit history
- IndexedDB persistence
- Recovery drafts
- Welcome deep-link preservation
- Welcome replay after a page refresh marker changes
- Local owner enrollment and sign-out
- Profile editing
- System, Light, and Dark theme switching
- Advanced route availability

### Manual viewport checks

Recommended viewport widths:

- 375 px
- 768 px
- 1024 px
- 1440 px

Check that:

- The page does not scroll horizontally.
- The mobile drawer traps focus and closes with Escape.
- Tables remain usable through contained horizontal scrolling.
- The welcome copy remains readable over video or fallback.
- The Workspace artwork remains decorative and low contrast.
- Light and Dark themes retain readable contrast.

## Project structure

```text
TraceForge/
├── public/
│   └── media/
│       ├── traceforge-welcome.mp4
│       └── traceforge-workspace-3d.png
├── src/
│   ├── components/                 # Advanced/Demo modules
│   ├── data/                       # Demo-only mock data
│   ├── workbench/
│   │   ├── pages/                  # Operational routes
│   │   ├── MemberContext.tsx       # Local owner state and access gate
│   │   ├── WelcomePage.tsx         # Welcome page and refresh gate
│   │   ├── WorkbenchContext.tsx    # Persistent workspace snapshot
│   │   ├── WorkbenchShell.tsx      # Sidebar, header, footer, mobile drawer
│   │   ├── components.tsx          # Shared operational UI
│   │   ├── db.ts                   # IndexedDB schema and transactions
│   │   ├── parser.ts               # File parsing and mapping suggestions
│   │   ├── validation.ts           # Normalization and validation rules
│   │   ├── exports.ts              # Catalog, audit, and sample downloads
│   │   └── types.ts                # Core domain interfaces
│   ├── App.tsx                     # Route composition
│   ├── App.test.tsx                # Application workflow tests
│   ├── index.css                   # Themes and responsive visual system
│   └── main.tsx                    # Application entry and font readiness
├── index.html
├── package.json
└── README.md
```

## Troubleshooting

### The welcome page appears after every refresh

This is intentional. Use Enter Workspace or Skip Intro to return to the preserved route. Normal sidebar navigation does not replay the welcome.

### The workspace asks for the owner passphrase after refresh

This is intentional because unlock state is memory-only. Profile and catalog data remain in IndexedDB.

### The video does not autoplay

The page remains fully usable. Browser autoplay rules or reduced-motion preferences may prevent automatic playback. Use the play control if available.

### An import was interrupted

Reopen `/imports/new`. TraceForge restores the latest saved preview and column mappings when a recovery draft exists.

### A manual correction disappeared

Select the same unresolved issue again. The recovery draft is stored per issue. Only edits made before the short autosave delay may be unavailable after a sudden shutdown.

### A file is rejected as a duplicate

TraceForge detected the same SHA-256 file digest in an existing import batch. Use the existing batch or modify the source file intentionally before importing again.

### JSON import fails

Confirm that the file contains a top-level array of flat objects. Nested objects, nested arrays, a single root object, and empty arrays are unsupported.

### A record cannot be published

Open the Review Queue and resolve or exclude every blocking issue associated with that record. Warnings alone do not block publication.

### Data is missing in another browser

TraceForge is browser-local. Data is not shared between browsers, browser profiles, devices, private browsing sessions, or cleared storage.

### The Advanced screen shows simulated information

That is expected. Only routes outside Advanced/Demo operate on imported catalog records.

### Browser storage was cleared

Clearing site data removes the local owner, imported records, audit history, preferences, and recovery drafts. There is no built-in restoration mechanism for cleared browser storage.

## Current limitations

- Single local owner
- One browser profile and one device
- No cloud synchronization
- No collaboration or member invitations
- No server-side authorization
- No credential recovery
- No PDF ingestion in the operational workflow
- No live OCR in the operational workflow
- No live AI enrichment in the operational workflow
- No ERP, PIM, or supplier API integration
- No configurable validation schema editor
- No built-in full-workspace backup/restore package
- CSV and JSON are the only operational input formats
- Export files are the only production-output interface

## Production evolution

Before shared or hosted use, the architecture should add:

1. A trusted backend service.
2. Managed identity with invitations and recovery.
3. Server-managed, revocable sessions.
4. Multi-factor authentication where appropriate.
5. Server-side role and permission enforcement.
6. Organization and tenant isolation.
7. Persistent database storage with backups.
8. Immutable member identifiers in audit history.
9. Rate limiting, security logging, and session revocation.
10. Secure runtime secret management for external integrations.
11. Catalog schema versioning and migration tooling.
12. PIM/ERP connectors and asynchronous import processing.
13. Operational monitoring, error reporting, and retention policies.

The current local data model provides a useful pilot foundation, but client-side checks must not be promoted as the final security boundary.

## Documentation maintenance

Update this README whenever any of the following change:

- Canonical fields
- File limits
- Validation rules
- IndexedDB schema version
- Route names
- Export schemas or filenames
- Access behavior
- Persistence or reset behavior
- Advanced modules becoming operational features
- Required runtime configuration

Keep documentation examples free from working credentials, tokens, secrets, private endpoints, or customer data.
#   T r a c e F o r g e  
 