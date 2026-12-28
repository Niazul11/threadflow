import { ReactNode, useEffect, useRef, useState } from 'react';
import { Boxes, ChevronDown, ClipboardCheck, Factory, LayoutDashboard, LogOut, Menu, Monitor, Moon, Search, Settings, Sun, Users, X } from 'lucide-react';
import type { User } from '../types';
import { links, Page } from '../lib/router';
import { TextSize, Theme, useDisplay } from '../lib/display';
import { changePage } from '../lib/motion';
import { PAGES_FOR } from '../lib/roles';
import QuickSearch from './QuickSearch';
import { Button, Modal, Segmented, Switch } from './ui';

const NAV: { page: Page; label: string; icon: typeof Boxes }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { page: 'orders', label: 'Orders', icon: Boxes },
  { page: 'buyers', label: 'Buyers', icon: Users },
  { page: 'production', label: 'Production', icon: Factory },
  { page: 'quality', label: 'Quality check', icon: ClipboardCheck },
];

export const MOTTO = 'Your order. Our word.';

export const ROLE_NAMES = { admin: 'Admin', merchandiser: 'Merchandiser', production: 'Production', viewer: 'Viewer' };

export function Logo({ light = true, motto = false }: { light?: boolean; motto?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="8" fill="#5fc48d" />
        <path d="M6 10H26M13 10V25M13 17.5H22" stroke="#121416" strokeWidth="3.6" fill="none" />
      </svg>
      <span>
        <span className={`block font-display text-xl font-semibold ${motto ? 'leading-6' : ''} ${light ? 'text-loom-ink' : 'text-ink'}`}>ThreadFlow</span>
        {motto && <span className="block text-xs leading-4 whitespace-nowrap text-loom-muted">{MOTTO}</span>}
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
  const nav = NAV.filter((n) => PAGES_FOR[user.role].includes(n.page));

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

  function openSettings() {
    setMenuOpen(false);
    setSettingsOpen(true);
  }

  const home = (
    <a href={links.page('dashboard')} data-plain className="rounded-lg transition-opacity hover:opacity-80" aria-label="ThreadFlow, go to the dashboard" title="Go to the dashboard">
      <Logo motto />
    </a>
  );
  const iconButton = 'h-10 w-10 items-center justify-center rounded-[10px] text-loom-muted hover:bg-loom-raised hover:text-loom-ink';

  return (
    <div className="min-h-screen">
      <a href="#main" data-plain className="sr-only-focusable fixed top-2 left-2 z-[70] rounded-lg bg-brand px-4 py-2 font-semibold text-on-brand">
        Skip to main content
      </a>

      {/* First line: logo, search, who is signed in, settings. Second line: the pages, which a phone keeps behind the menu button. */}
      <header className="sticky top-0 z-30 border-b border-loom-raised bg-loom text-loom-ink">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-10">
          <div className="flex h-16 items-center justify-between gap-4 sm:grid sm:grid-cols-[1fr_13rem_1fr] min-[54rem]:grid-cols-[1fr_19rem_1fr] lg:grid-cols-[1fr_26rem_1fr]">
            <div className="flex items-center gap-2">
              <button onClick={() => setMenuOpen(true)} className={`${iconButton} flex sm:hidden`} aria-label="Open menu" aria-expanded={menuOpen}>
                <Menu size={22} />
              </button>
              {home}
            </div>
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="flex h-10 w-10 items-center justify-center gap-2.5 rounded-[10px] text-sm text-loom-muted hover:text-loom-ink sm:w-full sm:justify-start sm:bg-loom-raised sm:px-3.5"
            >
              <Search size={18} aria-hidden />
              <span className="hidden truncate sm:inline">Search orders</span>
              <kbd className="ml-auto hidden font-sans text-xs lg:inline">Ctrl K</kbd>
            </button>
            <div className="hidden items-center justify-end gap-1.5 sm:flex">
              <AccountMenu user={user} onSignOut={onSignOut} />
              <button onClick={openSettings} className={`${iconButton} flex`} aria-label="Settings" title="Settings">
                <Settings size={20} />
              </button>
            </div>
          </div>

          <nav aria-label="Main" className="hidden pb-2.5 sm:block">
            <ul className="-ml-3 flex gap-1">
              {nav.map(({ page: p, label }) => (
                <li key={p}>
                  <a
                    href={links.page(p)}
                    data-plain
                    aria-current={page === p ? 'page' : undefined}
                    className={`relative block rounded-[10px] px-3 py-2 text-sm font-medium whitespace-nowrap ${page === p ? 'text-loom-ink' : 'text-loom-muted hover:text-loom-ink'}`}
                  >
                    {page === p && <span className="absolute inset-0 rounded-[10px] bg-loom-raised" aria-hidden />}
                    <span className="relative">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 sm:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="fade-in absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} aria-hidden />
          <div className="slide-in-left relative flex h-full w-72 max-w-[85vw] flex-col bg-loom p-4 text-loom-ink">
            <button onClick={() => setMenuOpen(false)} className={`${iconButton} flex self-end`} aria-label="Close menu" autoFocus>
              <X size={20} />
            </button>
            <nav aria-label="Main" className="mt-2 flex-1">
              <ul className="space-y-1">
                {nav.map(({ page: p, label, icon: Icon }) => (
                  <li key={p}>
                    <a
                      href={links.page(p)}
                      data-plain
                      onClick={() => setMenuOpen(false)}
                      aria-current={page === p ? 'page' : undefined}
                      className={`flex items-center gap-3 rounded-[10px] px-3 py-3 font-medium ${page === p ? 'bg-loom-raised' : 'text-loom-muted hover:text-loom-ink'}`}
                    >
                      <Icon size={19} className={page === p ? 'text-chalk' : ''} aria-hidden /> {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="border-t border-loom-raised pt-4">
              <Person user={user} />
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm font-medium">
                <button onClick={openSettings} className="flex items-center justify-center gap-2 rounded-[10px] border border-loom-muted/30 py-2.5 hover:bg-loom-raised">
                  <Settings size={16} aria-hidden /> Settings
                </button>
                <button onClick={onSignOut} className="flex items-center justify-center gap-2 rounded-[10px] border border-loom-muted/30 py-2.5 hover:bg-loom-raised">
                  <LogOut size={16} aria-hidden /> Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        {children}
      </main>

      {searchOpen && <QuickSearch pages={nav} onClose={() => setSearchOpen(false)} />}
      {settingsOpen && <DisplaySettings onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}

// The name of the person who is signed in, with their role under it.
function Person({ user, nameClass = '' }: { user: User; nameClass?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-chalk text-sm font-semibold text-[#121416]" aria-hidden>
        {user.name.charAt(0).toUpperCase()}
      </span>
      <p className={`min-w-0 truncate text-left text-sm leading-5 font-semibold ${nameClass}`}>
        {user.name}
        <span className="block text-xs leading-4 font-normal text-loom-muted">{ROLE_NAMES[user.role]}</span>
      </p>
    </div>
  );
}

// A click on the name opens a small menu with the way out.
function AccountMenu({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // A click anywhere else or Esc closes it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`${user.name}, ${ROLE_NAMES[user.role]}, account`}
        className={`flex items-center gap-2 rounded-xl py-1 pr-2 pl-1.5 hover:bg-loom-raised ${open ? 'bg-loom-raised' : ''}`}
      >
        <Person user={user} nameClass="hidden md:block" />
        <ChevronDown size={16} className={`text-loom-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <div className="drop absolute top-full z-20 right-0 mt-2 w-60 rounded-xl border border-line bg-surface p-1.5 text-ink shadow-xl">
          <p className="px-3 pt-2 text-sm font-semibold">{user.name}</p>
          <p className="truncate border-b border-line px-3 pb-3 text-xs text-muted">{user.email}</p>
          <button onClick={onSignOut} className="mt-1.5 flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-sunken">
            <LogOut size={16} aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function DisplaySettings({ onClose }: { onClose: () => void }) {
  const { settings, update, reset } = useDisplay();
  return (
    <Modal title="Settings" onClose={onClose} placement="right">
      <div className="space-y-7">
        <Segmented<Theme>
          legend="Theme"
          value={settings.theme}
          onChange={(theme) => changePage(() => update({ theme }))}
          options={[
            { value: 'light', label: 'Light', icon: <Sun size={16} aria-hidden /> },
            { value: 'dark', label: 'Dark', icon: <Moon size={16} aria-hidden /> },
            { value: 'system', label: 'System', icon: <Monitor size={16} aria-hidden /> },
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
