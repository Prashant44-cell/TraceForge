import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { WorkbenchSnapshot } from './types';
import { getSnapshot } from './db';

/* oxlint-disable react/only-export-components -- Provider and its colocated hook form one public context API. */

interface ContextValue { snapshot: WorkbenchSnapshot | null; loading: boolean; refresh: () => Promise<void> }
const Context = createContext<ContextValue | null>(null);

export function WorkbenchProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<WorkbenchSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => { setSnapshot(await getSnapshot()); setLoading(false); }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => { void navigator.storage?.persist?.(); }, []);
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const preference = snapshot?.settings.theme ?? 'system';
      const resolved = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
    };
    applyTheme();
    media.addEventListener?.('change', applyTheme);
    return () => media.removeEventListener?.('change', applyTheme);
  }, [snapshot?.settings.theme]);
  return <Context.Provider value={{ snapshot, loading, refresh }}>{children}</Context.Provider>;
}

export function useWorkbench() {
  const value = useContext(Context);
  if (!value) throw new Error('useWorkbench must be used inside WorkbenchProvider.');
  return value;
}
