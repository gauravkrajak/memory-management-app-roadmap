import { useState, useEffect, useCallback } from 'react';
import { AppSettings, getSettings, updateSettings } from '../db/database';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    getSettings().then(s => {
      setSettings(s);
      applyTheme(s.theme);
    });
  }, []);

  const update = useCallback(async (partial: Partial<AppSettings>) => {
    if (!settings) return;
    const updated = { ...settings, ...partial };
    await updateSettings(updated);
    setSettings(updated);
    if (partial.theme) applyTheme(partial.theme);
  }, [settings]);

  return { settings, updateSettings: update };
}

function applyTheme(theme: 'dark' | 'light' | 'auto') {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else if (theme === 'light') {
    root.classList.remove('dark');
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }
}
