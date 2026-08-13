import { useState } from 'react';
import { Check, KeyRound, Laptop, LockKeyhole, Moon, ShieldAlert, Sun, Trash2 } from 'lucide-react';
import { useWorkbench } from '../WorkbenchContext';
import { changeLocalPassphrase, removeLocalOwner, updateSettings } from '../db';
import type { ThemePreference } from '../types';

const themes: { id: ThemePreference; label: string; detail: string; Icon: typeof Laptop }[] = [
  { id: 'system', label: 'System', detail: 'Follow this device automatically', Icon: Laptop },
  { id: 'light', label: 'Light', detail: 'Paper-white industrial workbench', Icon: Sun },
  { id: 'dark', label: 'Dark', detail: 'Cinematic low-light workspace', Icon: Moon },
];

export function SettingsPage() {
  const { snapshot, refresh } = useWorkbench();
  const [passphraseStatus, setPassphraseStatus] = useState('');
  const theme = snapshot?.settings.theme ?? 'system';
  const chooseTheme = async (preference: ThemePreference) => { await updateSettings({ theme: preference }); await refresh(); };
  const changePassphrase = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setPassphraseStatus('');
    const data = new FormData(event.currentTarget);
    const next = String(data.get('nextPassphrase') ?? '');
    if (next !== String(data.get('confirmPassphrase') ?? '')) { setPassphraseStatus('New passphrases do not match.'); return; }
    try { await changeLocalPassphrase(String(data.get('currentPassphrase') ?? ''), next); event.currentTarget.reset(); setPassphraseStatus('Passphrase changed.'); }
    catch (reason) { setPassphraseStatus(reason instanceof Error ? reason.message : 'Passphrase could not be changed.'); }
  };
  return <div className="page-stack">
    <header className="page-heading"><div><p className="eyebrow">Workspace controls</p><h1>Settings</h1><p>Choose the visual environment and manage this device’s access boundary.</p></div></header>
    <section className="panel settings-section" aria-labelledby="theme-heading"><div className="section-heading"><div><h2 id="theme-heading">Appearance</h2><p>System changes automatically when your device switches between light and dark.</p></div></div><div className="theme-options">{themes.map(({ id, label, detail, Icon }) => <button type="button" key={id} className={`theme-option ${theme === id ? 'theme-option-active' : ''}`} aria-label={`${label}: ${detail}`} aria-pressed={theme === id} onClick={() => void chooseTheme(id)}><span className="theme-option-icon"><Icon /></span><span><strong>{label}</strong><small>{detail}</small></span>{theme === id && <Check className="theme-check" />}</button>)}</div></section>
    <section className="panel settings-section"><div className="section-heading"><div><h2>Local member access</h2><p>Change the owner passphrase used to unlock this browser-local workspace.</p></div><span className="status-pill status-warning"><LockKeyhole />Device-local</span></div><form className="passphrase-form" onSubmit={changePassphrase}><label><span className="field-label">Current passphrase</span><input name="currentPassphrase" type="password" autoComplete="current-password" required /></label><label><span className="field-label">New passphrase</span><input name="nextPassphrase" type="password" autoComplete="new-password" minLength={12} required /></label><label><span className="field-label">Confirm new passphrase</span><input name="confirmPassphrase" type="password" autoComplete="new-password" minLength={12} required /></label><div className="form-actions"><span role="status" className="save-status">{passphraseStatus}</span><button className="btn-secondary"><KeyRound />Change passphrase</button></div></form></section>
    <section className="panel settings-section future-boundary"><div className="section-heading"><div><h2>Future deployment boundary</h2><p>The current gate controls casual access on one device. Moving to shared or cloud use affects these areas:</p></div><ShieldAlert /></div><ul><li><strong>Identity:</strong> replace local enrollment with managed member invitations and recovery.</li><li><strong>Authorization:</strong> enforce roles and catalog permissions on a server, not only in the interface.</li><li><strong>Sessions:</strong> use revocable server sessions in secure cookies and add multi-factor authentication.</li><li><strong>Data:</strong> isolate organizations, attribute audit events to immutable member IDs, and encrypt backups.</li></ul></section>
    <section className="panel settings-section danger-zone"><div><h2>Remove local owner and workspace</h2><p>Deletes the member profile, access verifier, imported data, audit history, and settings from this browser.</p></div><button className="btn-danger" onClick={async () => { if (window.prompt('Type REMOVE to delete this owner and all local workspace data.') === 'REMOVE') { await removeLocalOwner(); window.location.assign('/'); } }}><Trash2 />Remove everything</button></section>
  </div>;
}
