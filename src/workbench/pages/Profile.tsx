import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, Building2, Clock3, Mail, MapPin, Phone, Save, UserRound } from 'lucide-react';
import { useMember } from '../MemberContext';

export function ProfilePage() {
  const { profile, saveProfile } = useMember();
  const [status, setStatus] = useState('');
  const autosaveTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(autosaveTimer.current), []);
  if (!profile) return null;
  const initials = profile.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  const profilePatch = (form: HTMLFormElement) => {
    const data = new FormData(form);
    return {
      fullName: String(data.get('fullName') ?? '').trim(), email: String(data.get('email') ?? '').trim(),
      company: String(data.get('company') ?? '').trim(), jobTitle: String(data.get('jobTitle') ?? '').trim(),
      department: String(data.get('department') ?? '').trim(), phone: String(data.get('phone') ?? '').trim(),
      location: String(data.get('location') ?? '').trim(), timezone: String(data.get('timezone') ?? '').trim(),
    };
  };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); window.clearTimeout(autosaveTimer.current); setStatus('Saving…');
    await saveProfile(profilePatch(event.currentTarget));
    setStatus('Profile saved.');
  };
  const scheduleAutosave = (event: React.FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget;
    window.clearTimeout(autosaveTimer.current);
    if (!form.checkValidity()) { setStatus('Complete the required fields to autosave.'); return; }
    const patch = profilePatch(form);
    setStatus('Autosaving…');
    autosaveTimer.current = window.setTimeout(() => { void saveProfile(patch).then(() => setStatus('Profile autosaved locally.')); }, 500);
  };
  return <div className="page-stack">
    <header className="page-heading"><div><p className="eyebrow">Member identity</p><h1>Profile</h1><p>Keep the workspace owner’s operational details current.</p></div></header>
    <section className="profile-hero panel"><div className="profile-avatar" aria-hidden="true">{initials || <UserRound />}</div><div><div className="profile-title"><h2>{profile.fullName}</h2><span className="status-pill status-success"><BadgeCheck />{profile.role}</span></div><p>{[profile.jobTitle, profile.company].filter(Boolean).join(' · ') || 'Catalog workspace owner'}</p><div className="profile-facts">{profile.email && <span><Mail />{profile.email}</span>}{profile.location && <span><MapPin />{profile.location}</span>}<span><Clock3 />{profile.timezone}</span></div></div></section>
    <form className="panel profile-form" onSubmit={submit} onChange={scheduleAutosave}>
      <div className="section-heading"><div><h2>Member details</h2><p>These details stay in this browser and identify the local workspace owner.</p></div></div>
      <div className="form-grid">
        <label><span className="field-label">Full name</span><input name="fullName" defaultValue={profile.fullName} autoComplete="name" required /></label>
        <label><span className="field-label">Work email</span><input name="email" type="email" defaultValue={profile.email} autoComplete="email" required /></label>
        <label><span className="field-label">Company</span><span className="input-with-icon"><Building2 /><input name="company" defaultValue={profile.company} autoComplete="organization" /></span></label>
        <label><span className="field-label">Job title</span><input name="jobTitle" defaultValue={profile.jobTitle} autoComplete="organization-title" /></label>
        <label><span className="field-label">Department</span><input name="department" defaultValue={profile.department} /></label>
        <label><span className="field-label">Phone</span><span className="input-with-icon"><Phone /><input name="phone" type="tel" defaultValue={profile.phone} autoComplete="tel" /></span></label>
        <label><span className="field-label">Location</span><span className="input-with-icon"><MapPin /><input name="location" defaultValue={profile.location} autoComplete="address-level2" /></span></label>
        <label><span className="field-label">Timezone</span><input name="timezone" defaultValue={profile.timezone} required /></label>
      </div>
      <div className="form-actions"><span role="status" className="save-status">{status}</span><button className="btn-primary"><Save />Save profile</button></div>
    </form>
  </div>;
}
