import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { deleteRecoveryDraft, getRecoveryDraft, getSnapshot, importBatch, publishReady, resetWorkspace, resolveIssue, saveRecoveryDraft } from './db';
import type { ColumnMapping, ParsedSupplierFile } from './types';

const mappings: ColumnMapping[] = [
  { sourceColumn: 'Manufacturer', canonicalField: 'brand' },
  { sourceColumn: 'MPN', canonicalField: 'part_number' },
  { sourceColumn: 'Mass', canonicalField: 'weight' },
];
const parsed: ParsedSupplierFile = { fileName: 'supplier.csv', format: 'csv', fileSize: 120, fileHash: 'unique-hash', headers: ['Manufacturer', 'MPN', 'Mass'], rows: [{ Manufacturer: 'Acme', MPN: 'A-1', Mass: '850 g' }], parseWarnings: [] };

describe('local workspace persistence', () => {
  beforeEach(async () => { await resetWorkspace(); });

  it('imports transactionally, prevents duplicate files, resolves warnings, and publishes', async () => {
    const batchId = await importBatch(parsed, mappings);
    let snapshot = await getSnapshot();
    expect(snapshot.batches[0].id).toBe(batchId);
    expect(snapshot.records[0].attributes.weight.value).toBe('0.85 kg');
    const issue = snapshot.issues.find(item => item.field === 'weight');
    expect(issue?.severity).toBe('warning');
    await expect(importBatch(parsed, mappings)).rejects.toThrow('already been imported');
    await resolveIssue(issue!.id, 'accept');
    expect(await publishReady(batchId)).toBe(1);
    snapshot = await getSnapshot();
    expect(snapshot.records[0].state).toBe('published');
    expect(snapshot.audits.map(audit => audit.action)).toEqual(expect.arrayContaining(['imported', 'accepted_suggestion', 'published']));
  });

  it('rejects unsupported units entered during review', async () => {
    const invalid = { ...parsed, fileHash: 'invalid-hash', rows: [{ Manufacturer: 'Acme', MPN: 'A-2', Mass: '4 stones' }] };
    await importBatch(invalid, mappings);
    const issue = (await getSnapshot()).issues.find(item => item.ruleCode === 'unsupported_unit');
    await expect(resolveIssue(issue!.id, 'edit', '5 stones')).rejects.toThrow('supported weight');
  });

  it('recovers unfinished import and review drafts after a new database read', async () => {
    await saveRecoveryDraft('import:new', 'import', { parsed, mappings });
    await saveRecoveryDraft('review:issue-1', 'review', '1.25 kg');
    expect((await getRecoveryDraft<{ parsed: ParsedSupplierFile }>('import:new'))?.payload.parsed.fileName).toBe('supplier.csv');
    expect((await getRecoveryDraft<string>('review:issue-1'))?.payload).toBe('1.25 kg');
    await deleteRecoveryDraft('review:issue-1');
    expect(await getRecoveryDraft('review:issue-1')).toBeUndefined();
  });
});
