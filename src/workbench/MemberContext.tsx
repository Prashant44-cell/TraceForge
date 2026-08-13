import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck, UserRoundPlus } from 'lucide-react';
import type { MemberProfile } from './types';
import { enrollLocalOwner, getMemberProfile, updateMemberProfile, verifyLocalOwner } from './db';

/* oxlint-disable react/only-export-components -- Provider, gate, and hook share one member-access API. */

interface MemberContextValue {
  profile: MemberProfile | null;
  loading: boolean;
  unlocked: boolean;
  enroll: (profile: Omit<MemberProfile, 'id' | 'role' | 'createdAt' | 'updatedAt'>, passphrase: string) => Promise<void>;
  login: (email: string, passphrase: string) => Promise<boolean>;
  logout: () => void;
  saveProfile: (patch: Partial<Omit<MemberProfile, 'id' | 'role' | 'createdAt'>>) => Promise<void>;
}

const MemberContext = createContext<MemberContextValue | null>(null);

export function MemberProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const refreshProfile = useCallback(async () => { setProfile(await getMemberProfile() ?? null); setLoading(false); }, []);
  useEffect(() => { void refreshProfile(); }, [refreshProfile]);
  const value = useMemo<MemberContextValue>(() => ({
    profile, loading, unlocked,
    enroll: async (details, passphrase) => { const member = await enrollLocalOwner(details, passphrase); setProfile(member); setUnlocked(true); },
    login: async (email, passphrase) => { const valid = await verifyLocalOwner(email, passphrase); if (valid) setUnlocked(true); return valid; },
    logout: () => setUnlocked(false),
    saveProfile: async patch => setProfile(await updateMemberProfile(patch)),
  }), [loading, profile, unlocked]);
  return <MemberContext.Provider value={value}>{children}</MemberContext.Provider>;
}

export function useMember() {
  const value = useContext(MemberContext);
  if (!value) throw new Error('useMember must be used inside MemberProvider.');
  return value;
}

function MemberAccessPage() {
  const { profile, enroll, login } = useMember();
  const setup = !profile;
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (lockedUntil <= now) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [lockedUntil, now]);
  const remaining = Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (remaining) return;
    setError(''); setBusy(true);
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') ?? '');
    const passphrase = String(data.get('passphrase') ?? '');
    try {
      if (setup) {
        if (passphrase !== String(data.get('confirmPassphrase') ?? '')) throw new Error('Passphrases do not match.');
        await enroll({
          fullName: String(data.get('fullName') ?? '').trim(), email, company: String(data.get('company') ?? '').trim(),
          jobTitle: String(data.get('jobTitle') ?? '').trim(), department: '', phone: '', location: '',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }, passphrase);
      } else {
        const valid = await login(email, passphrase);
        if (!valid) {
          const nextAttempts = attempts + 1;
          setAttempts(nextAttempts);
          if (nextAttempts >= 5) { setLockedUntil(Date.now() + 30_000); setNow(Date.now()); setAttempts(0); }
          throw new Error('Email or passphrase is incorrect.');
        }
      }
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Access could not be verified.'); }
    finally { setBusy(false); }
  };
  return <main className="access-page">
    <section className="access-story" aria-labelledby="access-title">
      <div className="access-brand"><span className="welcome-brand-mark"><ShieldCheck /></span><span><strong>TraceForge</strong><small>Supplier Catalog Quality Workbench</small></span></div>
      <div><p className="access-kicker">Private local workspace</p><h1 id="access-title">{setup ? 'Create the workspace owner.' : `Welcome back${profile?.fullName ? `, ${profile.fullName.split(' ')[0]}` : ''}.`}</h1><p>{setup ? 'Enroll the one member who can open this browser-local pilot and manage its trusted catalog.' : 'Unlock the catalog workbench to continue reviewing supplier data.'}</p></div>
      <div className="access-evidence"><ShieldCheck /><span><strong>Local access boundary</strong><small>Catalog data and the derived passphrase verifier stay on this device.</small></span></div>
    </section>
    <section className="access-form-panel" aria-label={setup ? 'Owner setup' : 'Member sign in'}>
      <div className="access-form-heading">{setup ? <UserRoundPlus /> : <LockKeyhole />}<div><p>{setup ? 'First-time setup' : 'Member access'}</p><h2>{setup ? 'Enroll owner' : 'Sign in'}</h2></div></div>
      <form onSubmit={submit} className="access-form">
        {setup && <><label><span className="field-label">Full name</span><input name="fullName" autoComplete="name" required /></label><div className="access-form-grid"><label><span className="field-label">Company</span><input name="company" autoComplete="organization" /></label><label><span className="field-label">Job title</span><input name="jobTitle" autoComplete="organization-title" /></label></div></>}
        <label><span className="field-label">Work email</span><input name="email" type="email" autoComplete="username" defaultValue={profile?.email ?? ''} required /></label>
        <div><label className="field-label" htmlFor="access-passphrase">Passphrase</label><span className="password-field"><input id="access-passphrase" name="passphrase" type={showPassphrase ? 'text' : 'password'} autoComplete={setup ? 'new-password' : 'current-password'} minLength={setup ? 12 : undefined} required /><button type="button" aria-label={showPassphrase ? 'Hide passphrase' : 'Show passphrase'} onClick={() => setShowPassphrase(value => !value)}>{showPassphrase ? <EyeOff /> : <Eye />}</button></span>{setup && <small className="field-help">Use 12 or more characters. It cannot be recovered.</small>}</div>
        {setup && <label><span className="field-label">Confirm passphrase</span><input name="confirmPassphrase" type={showPassphrase ? 'text' : 'password'} autoComplete="new-password" minLength={12} required /></label>}
        {error && <div role="alert" className="alert-danger"><KeyRound className="h-5 w-5 shrink-0" /><span>{error}</span></div>}
        {remaining > 0 && <p role="status" className="field-help">Too many attempts. Try again in {remaining} seconds.</p>}
        <button className="btn-primary access-submit" disabled={busy || remaining > 0}>{busy ? 'Verifying…' : setup ? 'Create owner and enter' : 'Enter workspace'}<ArrowRight /></button>
      </form>
      <p className="access-boundary">This is a single-device pilot lock. Production membership will require server-managed accounts, sessions, and permissions.</p>
    </section>
  </main>;
}

export function MemberGate({ children }: { children: React.ReactNode }) {
  const { loading, unlocked } = useMember();
  if (loading) return <main className="access-page access-loading"><span role="status">Preparing secure workspace…</span></main>;
  return unlocked ? children : <MemberAccessPage />;
}
