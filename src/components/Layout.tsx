import { ReactNode, useEffect, useState } from 'react';
import { Accessibility, Boxes, ClipboardCheck, Factory, LayoutDashboard, LogOut, Menu, Monitor, Moon, Search, Sun, Users, X } from 'lucide-react';
import type { User } from '../types';
import { links, Page } from '../lib/router';
import { TextSize, Theme, useDisplay } from '../lib/display';
import QuickSearch from './QuickSearch';
import { Button, Modal, Segmented, Switch } from './ui';

const NAV: { page: Page; label: string; icon: typeof Boxes }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { page: 'orders', label: 'Orders', icon: Boxes },
  { page: 'buyers', label: 'Buyers', icon: Users },
  { page: 'production', label: 'Production', icon: Factory },
  { page: 'quality', label: 'Quality check', icon: ClipboardCheck },
];

export const ROLE_NAMES = { admin: 'Admin', merchandiser: 'Merchandiser', production: 'Production', viewer: 'Viewer' };

export function Logo({ light = true }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill="var(--tf-chalk)" />
        <path d="M7 22 L12 10 M14 22 L19 10 M21 22 L26 10" stroke="white" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className={`font-display text-xl font-bold ${light ? 'text-loom-ink' : 'text-ink'}`} style={{ fontStretch: '88%' }}>
        ThreadFlow
      </span>
    </span>
  );
}

interface Props {
  user: User;
  page: Page;
  onSignOut: () => void;
  children: ReactNode;
}

export default function Layout({ user, page, onSignOut, children }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Ctrl+K (or Cmd+K) opens the quick search from any page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      if (!document.querySelector('[role="dialog"]')) setSearchOpen(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => setMenuOpen(false), [page]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const sidebar = (
    <div className="flex h-full flex-col bg-loom px-4 py-5 text-loom-ink">
      <a href={links.page('dashboard')} data-plain className="rounded-lg px-2">
        <Logo />
      </a>
      <p className="mt-1 px-2 text-xs text-loom-muted">Order and production tracking</p>

      <button
        onClick={() => {
          setMenuOpen(false);
          setSearchOpen(true);
        }}
        className="mt-6 flex items-center gap-3 rounded-[10px] border border-loom-muted/30 px-3 py-2 text-sm text-loom-muted hover:bg-loom-raised hover:text-loom-ink"
      >
        <Search size={16} aria-hidden /> Search <kbd className="ml-auto hidden font-sans text-xs lg:inline">Ctrl K</kbd>
      </button>

      <nav aria-label="Main" className="mt-5 flex-1">
        <ul className="space-y-1">
          {NAV.map(({ page: p, label, icon: Icon }) => {
            const active = page === p;
            return (
              <li key={p}>
                <a
                  href={links.page(p)}
                  data-plain
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium ${
                    active ? 'bg-loom-raised text-loom-ink' : 'text-loom-muted hover:bg-loom-raised/60 hover:text-loom-ink'
                  }`}
                >
                  {active && <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-chalk" aria-hidden />}
                  <Icon size={18} aria-hidden />
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <button onClick={() => setSettingsOpen(true)} className="mb-3 flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium text-loom-muted hover:bg-loom-raised/60 hover:text-loom-ink">
        <Accessibility size={18} aria-hidden /> Display settings
      </button>

      <div className="rounded-xl bg-loom-raised p-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-chalk text-sm font-bold text-white" aria-hidden>
            {user.name.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{user.name}</span>
            <span className="block text-xs text-loom-muted">{ROLE_NAMES[user.role]}</span>
          </span>
        </div>
        <button onClick={onSignOut} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-loom-muted/30 py-2 text-sm font-medium hover:bg-loom">
          <LogOut size={15} aria-hidden /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      <a href="#main" data-plain className="sr-only-focusable fixed top-2 left-2 z-[70] rounded-lg bg-brand px-4 py-2 font-semibold text-on-brand">
        Skip to main content
      </a>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">{sidebar}</aside>

      <header className="sticky top-0 z-30 flex items-center justify-between bg-loom px-4 py-3 lg:hidden">
        <Logo />
        <button onClick={() => setMenuOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-[10px] text-loom-ink hover:bg-loom-raised" aria-label="Open menu" aria-expanded={menuOpen}>
          <Menu size={22} />
        </button>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-[#06100f]/55" onClick={() => setMenuOpen(false)} aria-hidden />
          <div className="relative h-full w-72 max-w-[85vw]">
            {sidebar}
            <button onClick={() => setMenuOpen(false)} className="absolute top-4 right-3 flex h-9 w-9 items-center justify-center rounded-[10px] text-loom-ink hover:bg-loom-raised" aria-label="Close menu">
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        {children}
      </main>

      {searchOpen && <QuickSearch pages={NAV} onClose={() => setSearchOpen(false)} />}
      {settingsOpen && <DisplaySettings onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}

export function DisplaySettings({ onClose }: { onClose: () => void }) {
  const { settings, update, reset } = useDisplay();
  return (
    <Modal title="Display settings" onClose={onClose} placement="right">
      <div className="space-y-7">
        <Segmented<Theme>
          legend="Theme"
          value={settings.theme}
          onChange={(theme) => update({ theme })}
          options={[
            { value: 'light', label: 'Light', icon: <Sun size={16} aria-hidden /> },
            { value: 'dark', label: 'Dark', icon: <Moon size={16} aria-hidden /> },
            { value: 'system', label: 'Device', icon: <Monitor size={16} aria-hidden /> },
          ]}
        />
        <Segmented<TextSize>
          legend="Text size"
          value={settings.textSize}
          onChange={(textSize) => update({ textSize })}
          options={[
            { value: 'default', label: 'Default' },
            { value: 'large', label: 'Large' },
            { value: 'larger', label: 'Larger' },
          ]}
        />
        <div className="divide-y divide-line rounded-xl border border-line px-4">
          <Switch checked={settings.highContrast} onChange={(highContrast) => update({ highContrast })} label="High contrast" description="Darker text, stronger borders and underlined links." />
          <Switch checked={settings.reduceMotion} onChange={(reduceMotion) => update({ reduceMotion })} label="Reduce motion" description="Turns off animations." />
        </div>
        <p className="text-xs text-muted">Saved on this device. Use Tab to move, Enter to choose and Esc to close a panel.</p>
        <Button variant="secondary" className="w-full" onClick={reset}>
          Reset to default
        </Button>
      </div>
    </Modal>
  );
}
