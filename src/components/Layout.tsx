import { ReactNode, useState } from 'react';
import { Boxes, ClipboardCheck, Factory, LayoutDashboard, LogOut, Menu, Users } from 'lucide-react';
import type { User } from '../types';

export type Page = 'dashboard' | 'orders' | 'buyers' | 'production' | 'quality';

const NAV: { page: Page; label: string; icon: typeof Boxes }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { page: 'orders', label: 'Orders', icon: Boxes },
  { page: 'buyers', label: 'Buyers', icon: Users },
  { page: 'production', label: 'Production', icon: Factory },
  { page: 'quality', label: 'Quality check', icon: ClipboardCheck },
];

const ROLE_NAMES = { admin: 'Admin', merchandiser: 'Merchandiser', production: 'Production', viewer: 'Viewer' };

interface Props {
  user: User;
  page: Page;
  onNavigate: (page: Page) => void;
  onSignOut: () => void;
  children: ReactNode;
}

export default function Layout({ user, page, onNavigate, onSignOut, children }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  const nav = (
    <nav className="space-y-1">
      {NAV.map(({ page: p, label, icon: Icon }) => (
        <button
          key={p}
          onClick={() => {
            onNavigate(p);
            setMenuOpen(false);
          }}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
            page === p ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Icon size={18} />
          {label}
        </button>
      ))}
    </nav>
  );

  const account = (
    <div className="border-t border-slate-200 pt-4">
      <p className="text-sm font-medium text-slate-800">{user.name}</p>
      <p className="text-xs text-slate-500">{ROLE_NAMES[user.role]}</p>
      <button onClick={onSignOut} className="mt-3 flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
        <LogOut size={16} /> Sign out
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-slate-200 bg-white p-4 lg:flex">
        <div>
          <Logo />
          <div className="mt-6">{nav}</div>
        </div>
        {account}
      </aside>

      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <Logo />
        <button onClick={() => setMenuOpen(!menuOpen)} className="rounded p-2 hover:bg-slate-100" aria-label="Menu">
          <Menu size={20} />
        </button>
      </header>
      {menuOpen && (
        <div className="space-y-4 border-b border-slate-200 bg-white p-4 lg:hidden">
          {nav}
          {account}
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">TF</div>
      <span className="text-lg font-semibold text-slate-900">ThreadFlow</span>
    </div>
  );
}
