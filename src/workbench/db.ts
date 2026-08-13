import { openDB, type DBSchema } from 'idb';
import type { AuditEvent, CatalogRecord, ImportBatch, ParsedSupplierFile, RawSupplierRow, ValidationIssue, WorkbenchSnapshot, WorkspaceSettings, ColumnMapping, MemberCredential, MemberProfile, RecoveryDraft } from './types';
import { canonicalIdentity, normalizeMeasurement, validateRows } from './validation';
import type { CanonicalField } from './types';

interface TraceForgeDB extends DBSchema {
  batches: { key: string; value: ImportBatch; indexes: { 'by-hash': string } };
  rawRows: { key: string; value: RawSupplierRow; indexes: { 'by-batch': string } };
  records: { key: string; value: CatalogRecord; indexes: { 'by-batch': string; 'by-identity': string; 'by-state': string } };
  issues: { key: string; value: ValidationIssue; indexes: { 'by-batch': string; 'by-record': string; 'by-resolution': string } };
  audits: { key: string; value: AuditEvent; indexes: { 'by-batch': string; 'by-record': string } };
  settings: { key: string; value: WorkspaceSettings };
  memberProfiles: { key: string; value: MemberProfile };
  memberCredentials: { key: string; value: MemberCredential };
  recoveryDrafts: { key: string; value: RecoveryDraft };
}

const DEFAULT_SETTINGS: WorkspaceSettings = { id: 'workspace', checklistDismissed: false, sidebarCollapsed: false, theme: 'system' };
const PASSWORD_ITERATIONS = 600_000;

// Keep the legacy database identifier so existing ProductIQ installations migrate without data loss.
const dbPromise = openDB<TraceForgeDB>('productiq-workbench', 3, {
  upgrade(db, oldVersion) {
    if (oldVersion < 1) {
      const batches = db.createObjectStore('batches', { keyPath: 'id' });
      batches.createIndex('by-hash', 'fileHash', { unique: true });
      const rawRows = db.createObjectStore('rawRows', { keyPath: 'id' });
      rawRows.createIndex('by-batch', 'batchId');
      const records = db.createObjectStore('records', { keyPath: 'id' });
      records.createIndex('by-batch', 'batchId');
      records.createIndex('by-identity', 'canonicalIdentity');
      records.createIndex('by-state', 'state');
      const issues = db.createObjectStore('issues', { keyPath: 'id' });
      issues.createIndex('by-batch', 'batchId');
      issues.createIndex('by-record', 'recordId');
      issues.createIndex('by-resolution', 'resolution');
      const audits = db.createObjectStore('audits', { keyPath: 'id' });
      audits.createIndex('by-batch', 'batchId');
      audits.createIndex('by-record', 'recordId');
      db.createObjectStore('settings', { keyPath: 'id' });
    }
    if (oldVersion < 2) {
      db.createObjectStore('memberProfiles', { keyPath: 'id' });
      db.createObjectStore('memberCredentials', { keyPath: 'id' });
    }
    if (oldVersion < 3) db.createObjectStore('recoveryDrafts', { keyPath: 'id' });
  },
});

export async function getSnapshot(): Promise<WorkbenchSnapshot> {
  const db = await dbPromise;
  const [batches, records, issues, audits, settings] = await Promise.all([
    db.getAll('batches'), db.getAll('records'), db.getAll('issues'), db.getAll('audits'), db.get('settings', 'workspace'),
  ]);
  return {
    batches: batches.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    records: records.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    issues: issues.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    audits: audits.sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    settings: { ...DEFAULT_SETTINGS, ...settings },
  };
}

export async function importBatch(parsed: ParsedSupplierFile, mappings: ColumnMapping[]): Promise<string> {
  const db = await dbPromise;
  if (await db.getFromIndex('batches', 'by-hash', parsed.fileHash)) throw new Error('This exact file has already been imported.');
  const now = new Date().toISOString();
  const batchId = `batch-${crypto.randomUUID()}`;
  const existing = await db.getAll('records');
  const { records, issues } = validateRows(batchId, parsed.fileName, parsed.rows, mappings, existing, now);
  const blockingCount = issues.filter(issue => issue.severity === 'blocking').length;
  const batch: ImportBatch = {
    id: batchId,
    fileName: parsed.fileName,
    format: parsed.format,
    fileHash: parsed.fileHash,
    fileSize: parsed.fileSize,
    mappings,
    status: blockingCount ? 'needs_review' : 'ready',
    totalRows: records.length,
    readyCount: records.filter(record => record.state === 'ready').length,
    issueCount: issues.length,
    blockingCount,
    publishedCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  const rawRows: RawSupplierRow[] = parsed.rows.map((values, index) => ({ id: `${batchId}-row-${index + 1}`, batchId, rowNumber: index + 2, values, importedAt: now }));
  const audits: AuditEvent[] = records.map(record => ({ id: crypto.randomUUID(), batchId, recordId: record.id, action: 'imported', actor: 'Validation engine', timestamp: now }));

  const tx = db.transaction(['batches', 'rawRows', 'records', 'issues', 'audits'], 'readwrite', { durability: 'strict' });
  await tx.objectStore('batches').add(batch);
  await Promise.all(rawRows.map(row => tx.objectStore('rawRows').add(row)));
  await Promise.all(records.map(record => tx.objectStore('records').add(record)));
  await Promise.all(issues.map(issue => tx.objectStore('issues').add(issue)));
  await Promise.all(audits.map(audit => tx.objectStore('audits').add(audit)));
  await tx.done;
  return batchId;
}

async function refreshBatch(tx: ReturnType<Awaited<typeof dbPromise>['transaction']>, batchId: string) {
  const batchStore = tx.objectStore('batches');
  const recordStore = tx.objectStore('records');
  const issueStore = tx.objectStore('issues');
  const batch = await batchStore.get(batchId);
  if (!batch) return;
  const records = await recordStore.index('by-batch').getAll(batchId);
  const issues = await issueStore.index('by-batch').getAll(batchId);
  const openBlocking = issues.filter(issue => issue.resolution === 'open' && issue.severity === 'blocking');
  batch.blockingCount = openBlocking.length;
  batch.issueCount = issues.filter(issue => issue.resolution === 'open').length;
  batch.readyCount = records.filter(record => record.state === 'ready').length;
  batch.publishedCount = records.filter(record => record.state === 'published').length;
  batch.status = batch.publishedCount === records.filter(r => r.state !== 'excluded').length && batch.publishedCount > 0
    ? 'published'
    : openBlocking.length ? 'needs_review' : 'ready';
  batch.updatedAt = new Date().toISOString();
  await batchStore.put!(batch);
}

export async function resolveIssue(issueId: string, action: 'accept' | 'edit' | 'ignore', value?: string) {
  const db = await dbPromise;
  const tx = db.transaction(['issues', 'records', 'audits', 'batches'], 'readwrite', { durability: 'strict' });
  const issue = await tx.objectStore('issues').get(issueId);
  if (!issue) throw new Error('Issue no longer exists.');
  if (action === 'ignore' && issue.severity === 'blocking') throw new Error('Blocking issues must be corrected or the record excluded.');
  const record = await tx.objectStore('records').get(issue.recordId);
  if (!record) throw new Error('Record no longer exists.');
  const beforeValue = issue.rawValue;
  const afterValue = action === 'accept' ? issue.suggestion : value;
  if (action !== 'ignore' && !afterValue?.trim()) throw new Error('Enter a corrected value.');
  const measurementFields: CanonicalField[] = ['weight', 'length', 'temperature', 'voltage'];
  const measurement = issue.field !== 'record' && measurementFields.includes(issue.field) && action !== 'ignore'
    ? normalizeMeasurement(issue.field, afterValue!) : undefined;
  if (measurement === null) throw new Error(`Enter a supported ${issue.field} value and unit.`);
  const correctedValue = measurement?.value ?? afterValue;

  if (issue.field !== 'record' && action !== 'ignore') {
    if (issue.field === 'brand') record.brand = correctedValue!;
    else if (issue.field === 'part_number') record.partNumber = correctedValue!;
    else if (issue.field === 'description') record.description = correctedValue!;
    else if (issue.field === 'category') record.category = correctedValue!;
    else record.attributes[issue.field] = { raw: issue.rawValue, value: correctedValue!, unit: measurement?.unit ?? record.attributes[issue.field]?.unit };
    record.canonicalIdentity = canonicalIdentity(record.brand, record.partNumber);
    record.updatedAt = new Date().toISOString();
  }
  issue.resolution = action === 'ignore' ? 'ignored' : 'resolved';
  issue.resolutionNote = action === 'ignore' ? 'Warning accepted by local user.' : 'Canonical value updated.';
  issue.resolvedAt = new Date().toISOString();
  await tx.objectStore('issues').put(issue);

  const remaining = (await tx.objectStore('issues').index('by-record').getAll(record.id))
    .filter(item => item.id !== issue.id && item.resolution === 'open' && item.severity === 'blocking');
  if (!remaining.length && record.state === 'needs_review') record.state = 'ready';
  await tx.objectStore('records').put(record);
  await tx.objectStore('audits').add({ id: crypto.randomUUID(), batchId: issue.batchId, recordId: record.id, issueId: issue.id, action: action === 'accept' ? 'accepted_suggestion' : action === 'edit' ? 'manual_edit' : 'ignored_warning', field: issue.field, beforeValue, afterValue: correctedValue, actor: 'Local user', timestamp: new Date().toISOString() });
  await refreshBatch(tx as never, issue.batchId);
  await tx.done;
}

export async function excludeRecord(recordId: string) {
  const db = await dbPromise;
  const tx = db.transaction(['issues', 'records', 'audits', 'batches'], 'readwrite', { durability: 'strict' });
  const record = await tx.objectStore('records').get(recordId);
  if (!record) return;
  record.state = 'excluded';
  record.updatedAt = new Date().toISOString();
  await tx.objectStore('records').put(record);
  const issues = await tx.objectStore('issues').index('by-record').getAll(recordId);
  await Promise.all(issues.map(issue => tx.objectStore('issues').put({ ...issue, resolution: 'resolved', resolutionNote: 'Record excluded.', resolvedAt: record.updatedAt })));
  const identityRecords = await tx.objectStore('records').index('by-identity').getAll(record.canonicalIdentity);
  const activeIdentityRecords = identityRecords.filter(item => item.id !== record.id && item.state !== 'excluded');
  if (activeIdentityRecords.length <= 1) {
    for (const remainingRecord of activeIdentityRecords) {
      const related = await tx.objectStore('issues').index('by-record').getAll(remainingRecord.id);
      const now = new Date().toISOString();
      await Promise.all(related.filter(issue => issue.resolution === 'open' && (issue.ruleCode === 'duplicate_in_batch' || (issue.ruleCode === 'conflicting_value' && issue.severity === 'blocking'))).map(issue => tx.objectStore('issues').put({ ...issue, resolution: 'resolved', resolutionNote: 'Resolved when the conflicting duplicate row was excluded.', resolvedAt: now })));
      const stillBlocking = related.filter(issue => issue.resolution === 'open' && issue.severity === 'blocking' && issue.ruleCode !== 'duplicate_in_batch' && !(issue.ruleCode === 'conflicting_value' && issue.severity === 'blocking'));
      if (!stillBlocking.length && remainingRecord.state === 'needs_review') await tx.objectStore('records').put({ ...remainingRecord, state: 'ready', updatedAt: now });
    }
  }
  await tx.objectStore('audits').add({ id: crypto.randomUUID(), batchId: record.batchId, recordId, action: 'excluded', actor: 'Local user', timestamp: record.updatedAt });
  await refreshBatch(tx as never, record.batchId);
  await tx.done;
}

export async function publishReady(batchId?: string) {
  const db = await dbPromise;
  const tx = db.transaction(['records', 'audits', 'batches', 'issues'], 'readwrite', { durability: 'strict' });
  const records = batchId ? await tx.objectStore('records').index('by-batch').getAll(batchId) : await tx.objectStore('records').getAll();
  const ready = records.filter(record => record.state === 'ready');
  const now = new Date().toISOString();
  await Promise.all(ready.map(async record => {
    record.state = 'published'; record.publishedAt = now; record.updatedAt = now;
    await tx.objectStore('records').put(record);
    await tx.objectStore('audits').add({ id: crypto.randomUUID(), batchId: record.batchId, recordId: record.id, action: 'published', actor: 'Local user', timestamp: now });
  }));
  for (const id of new Set(ready.map(record => record.batchId))) await refreshBatch(tx as never, id);
  await tx.done;
  return ready.length;
}

export async function updateSettings(patch: Partial<WorkspaceSettings>) {
  const db = await dbPromise;
  const current = await db.get('settings', 'workspace') ?? DEFAULT_SETTINGS;
  const tx = db.transaction('settings', 'readwrite', { durability: 'strict' });
  await tx.store.put({ ...current, ...patch, id: 'workspace' });
  await tx.done;
}

export async function resetWorkspace() {
  const db = await dbPromise;
  const tx = db.transaction(['batches', 'rawRows', 'records', 'issues', 'audits', 'recoveryDrafts'], 'readwrite');
  await Promise.all(['batches', 'rawRows', 'records', 'issues', 'audits', 'recoveryDrafts'].map(name => tx.objectStore(name as never).clear()));
  await tx.done;
}

function bytesToBase64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes));
}

async function deriveVerifier(passphrase: string, salt: Uint8Array, iterations: number) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations }, material, 256);
  return bytesToBase64(new Uint8Array(bits));
}

function base64ToBytes(value: string) {
  return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}

function timingSafeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

export async function getMemberProfile() {
  return (await dbPromise).get('memberProfiles', 'local-owner');
}

export async function enrollLocalOwner(profile: Omit<MemberProfile, 'id' | 'role' | 'createdAt' | 'updatedAt'>, passphrase: string) {
  if (passphrase.length < 12) throw new Error('Use at least 12 characters for the passphrase.');
  const db = await dbPromise;
  if (await db.get('memberCredentials', 'local-owner')) throw new Error('A local owner is already enrolled.');
  const now = new Date().toISOString();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const credential: MemberCredential = {
    id: 'local-owner', email: profile.email.trim().toLowerCase(), salt: bytesToBase64(salt),
    verifier: await deriveVerifier(passphrase, salt, PASSWORD_ITERATIONS), iterations: PASSWORD_ITERATIONS, createdAt: now,
  };
  const member: MemberProfile = {
    ...profile, id: 'local-owner', email: credential.email, role: 'Workspace owner', createdAt: now, updatedAt: now,
  };
  const tx = db.transaction(['memberProfiles', 'memberCredentials'], 'readwrite', { durability: 'strict' });
  await tx.objectStore('memberProfiles').add(member);
  await tx.objectStore('memberCredentials').add(credential);
  await tx.done;
  return member;
}

export async function verifyLocalOwner(email: string, passphrase: string) {
  const credential = await (await dbPromise).get('memberCredentials', 'local-owner');
  if (!credential || credential.email !== email.trim().toLowerCase()) return false;
  const verifier = await deriveVerifier(passphrase, base64ToBytes(credential.salt), credential.iterations);
  return timingSafeEqual(verifier, credential.verifier);
}

export async function updateMemberProfile(patch: Partial<Omit<MemberProfile, 'id' | 'role' | 'createdAt'>>) {
  const db = await dbPromise;
  const tx = db.transaction(['memberProfiles', 'memberCredentials'], 'readwrite', { durability: 'strict' });
  const profile = await tx.objectStore('memberProfiles').get('local-owner');
  const credential = await tx.objectStore('memberCredentials').get('local-owner');
  if (!profile || !credential) throw new Error('No local owner is enrolled.');
  const email = patch.email?.trim().toLowerCase() ?? profile.email;
  const next = { ...profile, ...patch, email, id: 'local-owner' as const, role: 'Workspace owner' as const, updatedAt: new Date().toISOString() };
  await tx.objectStore('memberProfiles').put(next);
  await tx.objectStore('memberCredentials').put({ ...credential, email });
  await tx.done;
  return next;
}

export async function changeLocalPassphrase(currentPassphrase: string, nextPassphrase: string) {
  if (nextPassphrase.length < 12) throw new Error('Use at least 12 characters for the new passphrase.');
  const db = await dbPromise;
  const profile = await db.get('memberProfiles', 'local-owner');
  if (!profile || !(await verifyLocalOwner(profile.email, currentPassphrase))) throw new Error('Current passphrase is incorrect.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const current = await db.get('memberCredentials', 'local-owner');
  const verifier = await deriveVerifier(nextPassphrase, salt, PASSWORD_ITERATIONS);
  const tx = db.transaction('memberCredentials', 'readwrite', { durability: 'strict' });
  await tx.store.put({
    ...current!, salt: bytesToBase64(salt), verifier, iterations: PASSWORD_ITERATIONS,
  });
  await tx.done;
}

export async function removeLocalOwner() {
  const db = await dbPromise;
  const stores = ['batches', 'rawRows', 'records', 'issues', 'audits', 'settings', 'memberProfiles', 'memberCredentials', 'recoveryDrafts'] as const;
  const tx = db.transaction(stores, 'readwrite');
  await Promise.all(stores.map(name => tx.objectStore(name).clear()));
  await tx.done;
}

export async function saveRecoveryDraft(id: string, kind: RecoveryDraft['kind'], payload: unknown) {
  const tx = (await dbPromise).transaction('recoveryDrafts', 'readwrite', { durability: 'strict' });
  await tx.store.put({ id, kind, payload, updatedAt: new Date().toISOString() });
  await tx.done;
}

export async function getRecoveryDraft<T>(id: string) {
  const draft = await (await dbPromise).get('recoveryDrafts', id);
  return draft ? { ...draft, payload: draft.payload as T } : undefined;
}

export async function deleteRecoveryDraft(id: string) {
  await (await dbPromise).delete('recoveryDrafts', id);
}

export async function getRawRow(id: string) {
  return (await dbPromise).get('rawRows', id);
}
