import { useEffect, useRef, useState } from 'react';
import { Activity, Boxes, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Database, FileSearch, FileUp, GitBranch, LayoutDashboard, LogOut, Menu, Network, Radio, Route, Search, Settings2, Sparkles, TestTube2, Trash2, UserRound, Workflow, X } from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useWorkbench } from './WorkbenchContext';
import { resetWorkspace, updateSettings } from './db';
import { useMember } from './MemberContext';

const primary = [
  ['/', 'Workspace', LayoutDashboard], ['/imports', 'Imports', FileUp], ['/review', 'Review queue', FileSearch], ['/catalog', 'Catalog', Database], ['/relationships', 'Relationships', GitBranch],
] as const;
const advanced = [
  ['/advanced/pipeline', 'Enrichment pipeline', Workflow], ['/advanced/ocr', 'OCR viewer', Search], ['/advanced/catalog', 'Legacy catalog', Boxes], ['/advanced/graph', 'Legacy graph', Network], ['/advanced/review', 'HITL studio', Activity], ['/advanced/api', 'API sandbox', TestTube2], ['/advanced/monitoring', 'Supplier monitor', Radio], ['/advanced/architecture', 'Architecture', Route], ['/advanced/usecases', 'Use cases', CircleHelp], ['/advanced/roadmap', 'Roadmap', Settings2],
] as const;

export function WorkbenchShell() {
  const { snapshot, refresh } = useWorkbench();
  const { profile, logout } = useMember();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(() => location.pathname.startsWith('/advanced'));
  const sidebarRef = useRef<HTMLElement>(null);
  const collapsed = snapshot?.settings.sidebarCollapsed ?? false;
  const issueCount = snapshot?.issues.filter(issue => issue.resolution === 'open').length ?? 0;
  useEffect(() => { setMobileOpen(false); if (location.pathname.startsWith('/advanced')) setAdvancedOpen(true); }, [location.pathname]);
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const sidebar = sidebarRef.current;
    const focusable = () => [...(sidebar?.querySelectorAll<HTMLElement>('a,button,[tabindex]:not([tabindex="-1"])') ?? [])].filter(el => !el.hasAttribute('disabled'));
    focusable()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
      if (event.key === 'Tab') { const items = focusable(); const first = items[0]; const last = items.at(-1); if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }
    };
    document.addEventListener('keydown', onKey); return () => { document.removeEventListener('keydown', onKey); previous?.focus(); };
  }, [mobileOpen]);
  const title = [...primary, ...advanced].find(([path]) => path === location.pathname)?.[1] ?? (location.pathname === '/profile' ? 'Profile' : location.pathname === '/settings' ? 'Settings' : location.pathname.startsWith('/imports/') ? 'Import details' : 'TraceForge');
  const initials = profile?.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'PI';
  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    <a href="#main-content" className="skip-link">Skip to main content</a>
    {mobileOpen && <button className="fixed inset-0 z-40 cursor-default bg-slate-950/40 lg:hidden" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside ref={sidebarRef} aria-label="Main navigation" className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}><div className="flex h-18 items-center justify-between border-b border-slate-200 px-4"><NavLink to="/" className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-700 text-white"><Sparkles className="h-5 w-5" /></span>{!collapsed && <span className="min-w-0"><strong className="block text-sm tracking-tight text-slate-950">TraceForge</strong><span className="block truncate text-[11px] text-slate-500">Catalog quality workbench</span></span>}</NavLink><button className="icon-btn lg:hidden" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button></div>
      <nav className="flex-1 overflow-y-auto p-3"><p className={`nav-section ${collapsed ? 'sr-only' : ''}`}>Workflow</p><div className="space-y-1">{primary.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'} title={collapsed ? label : undefined} className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}><Icon className="h-5 w-5 shrink-0" /><span className={collapsed ? 'sr-only' : ''}>{label}</span>{label === 'Review queue' && issueCount > 0 && <span className={`nav-badge ${collapsed ? 'absolute right-1 top-1' : 'ml-auto'}`}>{issueCount}</span>}</NavLink>)}</div>
        <div className="mt-6 border-t border-slate-200 pt-4"><button className="nav-item w-full" aria-expanded={advancedOpen} onClick={() => setAdvancedOpen(value => !value)} title={collapsed ? 'Advanced / Demo' : undefined}><TestTube2 className="h-5 w-5 shrink-0" /><span className={collapsed ? 'sr-only' : ''}>Advanced / Demo</span>{!collapsed && <ChevronDown className={`ml-auto h-4 w-4 transition-transform ${advancedOpen ? 'rotate-180' : ''}`} />}</button>{advancedOpen && <div className="mt-1 space-y-1">{advanced.map(([to, label, Icon]) => <NavLink key={to} to={to} title={collapsed ? label : undefined} className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}><Icon className="h-5 w-5 shrink-0" /><span className={collapsed ? 'sr-only' : ''}>{label}</span></NavLink>)}</div>}</div></nav>
      <div className="border-t border-slate-200 p-3"><NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`} title={collapsed ? 'Profile' : undefined}><UserRound className="h-5 w-5" /><span className={collapsed ? 'sr-only' : ''}>Profile</span></NavLink><NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`} title={collapsed ? 'Settings' : undefined}><Settings2 className="h-5 w-5" /><span className={collapsed ? 'sr-only' : ''}>Settings</span></NavLink><button className="nav-item hidden w-full lg:flex" onClick={async () => { await updateSettings({ sidebarCollapsed: !collapsed }); await refresh(); }} title={collapsed ? 'Expand sidebar' : undefined}>{collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}<span className={collapsed ? 'sr-only' : ''}>Collapse sidebar</span></button></div></aside>
    <div className="app-main"><header className="topbar"><button className="icon-btn lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></button><div><span className="text-sm font-bold text-slate-950">{title}</span>{location.pathname.startsWith('/advanced') && <span className="ml-3 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-800">Demo data</span>}</div><div className="ml-auto flex items-center gap-2"><span className="hidden text-xs font-semibold text-slate-500 md:inline">Stored on this device</span><NavLink to="/profile" className="member-chip" aria-label={`Open profile for ${profile?.fullName ?? 'workspace owner'}`}><span>{initials}</span><strong className="hidden sm:block">{profile?.fullName ?? 'Owner'}</strong></NavLink><button className="icon-btn" aria-label="Sign out" title="Sign out" onClick={logout}><LogOut className="h-4 w-4" /></button><button className="icon-btn" aria-label="Reset catalog data" title="Reset catalog data" onClick={async () => { if (window.confirm('Remove all imported files, records, issues, and audit events? Your member account, profile, and appearance settings will be kept.')) { await resetWorkspace(); await refresh(); window.location.assign('/'); } }}><Trash2 className="h-4 w-4" /></button></div></header><main id="main-content" tabIndex={-1} className="content"><Outlet /></main><footer className="border-t border-slate-200 px-5 py-4 text-center text-xs text-slate-500">TraceForge local pilot · Your supplier data stays in this browser</footer></div>
  </div>;
}
