// Display and accessibility settings: theme, text size, reduced motion and high contrast.
// They are saved in the browser and applied as data attributes on <html> (see index.css).
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'system';
export type TextSize = 'default' | 'large' | 'larger';

export interface DisplaySettings {
  theme: Theme;
  textSize: TextSize;
  reduceMotion: boolean;
  highContrast: boolean;
}

const STORAGE_KEY = 'threadflow-display';

function defaults(): DisplaySettings {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { theme: 'system', textSize: 'default', reduceMotion: prefersReduced, highContrast: false };
}

function load(): DisplaySettings {
  try {
    return { ...defaults(), ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') };
  } catch {
    return defaults();
  }
}

export function applyDisplay(settings: DisplaySettings) {
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.text = settings.textSize;
  root.dataset.motion = settings.reduceMotion ? 'reduce' : 'full';
  root.dataset.contrast = settings.highContrast ? 'high' : 'normal';
}

interface DisplayValue {
  settings: DisplaySettings;
  update: (changes: Partial<DisplaySettings>) => void;
  reset: () => void;
}

const DisplayContext = createContext<DisplayValue | null>(null);

export function DisplayProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<DisplaySettings>(load);

  useEffect(() => {
    applyDisplay(settings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

    // With "System", follow the device when it switches between light and dark.
    if (settings.theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = () => applyDisplay(settings);
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, [settings]);

  const value: DisplayValue = {
    settings,
    update: (changes) => setSettings((current) => ({ ...current, ...changes })),
    reset: () => setSettings(defaults()),
  };

  return <DisplayContext.Provider value={value}>{children}</DisplayContext.Provider>;
}

export function useDisplay() {
  const value = useContext(DisplayContext);
  if (!value) throw new Error('useDisplay must be used inside DisplayProvider');
  return value;
}
