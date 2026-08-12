import React, { useState } from 'react';
import {
  Bell,
  Search,
  UserCheck,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  Building2,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { User, UserRole } from '../types';

interface NavbarProps {
  currentUser: User;
  onOpenRoleSwitcher?: () => void;
  onOpenAiAssistant: () => void;
  onLogout: () => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  activeTabLabel?: string;
}

const ROLE_LABELS: Record<UserRole, { label: string; color: string }> = {
  super_admin: { label: 'Super Admin', color: 'bg-purple-950/80 text-purple-300 border-purple-800' },
  merchandiser: { label: 'Merchandiser', color: 'bg-blue-950/80 text-blue-300 border-blue-800' },
  production_planner: { label: 'Planner', color: 'bg-emerald-950/80 text-emerald-300 border-emerald-800' },
  line_supervisor: { label: 'Supervisor', color: 'bg-amber-950/80 text-amber-300 border-amber-800' },
  qc_inspector: { label: 'QC Inspector', color: 'bg-rose-950/80 text-rose-300 border-rose-800' },
  store_officer: { label: 'Store Officer', color: 'bg-teal-950/80 text-teal-300 border-teal-800' },
  hr_payroll_officer: { label: 'HR & Payroll', color: 'bg-indigo-950/80 text-indigo-300 border-indigo-800' },
  finance_officer: { label: 'Finance', color: 'bg-cyan-950/80 text-cyan-300 border-cyan-800' },
  buyer_user: { label: 'Buyer External', color: 'bg-orange-950/80 text-orange-300 border-orange-800' },
};

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onOpenRoleSwitcher,
  onOpenAiAssistant,
  onLogout,
  globalSearchQuery,
  setGlobalSearchQuery,
  activeTabLabel = 'Operations Dashboard',
}) => {
  const [showNotifications, setShowNotifications] = useState(false);

  const roleInfo = ROLE_LABELS[currentUser.role] || {
    label: currentUser.role,
    color: 'bg-slate-800 text-slate-300 border-slate-700',
  };

  return (
    <header className="h-16 bg-[#0F1B3C] border-b border-slate-800/80 px-6 lg:px-8 flex items-center justify-between flex-shrink-0 z-30 select-none">
      {/* Title & Plant Live Status */}
      <div className="flex items-center gap-4">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100">{activeTabLabel}</h2>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 text-xs font-medium border border-emerald-800/80">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Plant Live (Gazipur Unit 1)
        </span>
      </div>

      {/* Center Search Bar */}
      <div className="hidden lg:flex items-center flex-1 max-w-sm mx-6 relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
        <input
          type="text"
          placeholder="Search PO, style, buyer, fabric..."
          value={globalSearchQuery}
          onChange={(e) => setGlobalSearchQuery(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-lg pl-9 pr-3 py-1.5 focus:bg-slate-900 focus:outline-none focus:border-[#E8A33D] transition-colors placeholder:text-slate-500"
        />
      </div>

      {/* Right Stats & Controls */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="hidden xl:flex items-center gap-4 text-xs">
          <div className="flex gap-1.5">
            <span className="text-slate-400">Shift:</span>
            <span className="font-bold text-slate-200">Day (08:00 - 17:00)</span>
          </div>
          <div className="flex gap-1.5">
            <span className="text-slate-400">Eff:</span>
            <span className="font-bold text-emerald-400">78.4%</span>
          </div>
        </div>

        <div className="hidden xl:block w-px h-6 bg-slate-800" />

        {/* AI Director Copilot Drawer Launcher */}
        <button
          onClick={onOpenAiAssistant}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E8A33D]/10 text-[#E8A33D] hover:bg-[#E8A33D]/20 text-xs font-semibold border border-[#E8A33D]/30 transition-all shadow-2xs"
          title="Open AI Director Copilot"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#E8A33D]" />
          <span className="hidden sm:inline">AI Director</span>
        </button>

        {/* Role Pill or Role Switcher */}
        {currentUser.role === 'super_admin' && onOpenRoleSwitcher ? (
          <button
            onClick={onOpenRoleSwitcher}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 transition-all"
            title="Switch User Role (Super Admin)"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#E8A33D]" />
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${roleInfo.color}`}>
              {roleInfo.label}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>
        ) : (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200">
            <UserCheck className="w-3.5 h-3.5 text-[#E8A33D]" />
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${roleInfo.color}`}>
              {roleInfo.label}
            </span>
          </div>
        )}

        {/* Notifications Icon with Badge */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 hover:bg-slate-700 transition-colors relative"
            title="System Notifications"
          >
            <Bell className="w-4 h-4" />
            <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 border-2 border-slate-900 rounded-full" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-3 z-50 text-xs text-slate-200">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 font-semibold text-slate-100">
                <span>Notifications & Alerts</span>
                <span className="text-[10px] text-[#E8A33D] bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/60 font-bold">
                  3 New
                </span>
              </div>
              <div className="space-y-2 mt-2 max-h-64 overflow-y-auto">
                <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-800/60 flex gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-amber-200">Fabric Stock Shortage</div>
                    <div className="text-slate-300 text-[11px]">280 GSM Stretch Twill for PO-2026-8802 below threshold.</div>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700 flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-100">PP Sample Approved</div>
                    <div className="text-slate-400 text-[11px]">Nordic Trend AB approved PP Sample v2 for STY-2026-101.</div>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700 flex gap-2">
                  <Building2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-100">Commercial Invoice Issued</div>
                    <div className="text-slate-400 text-[11px]">INV-2026-0182 created for $98,000.00 USD.</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={onLogout}
          className="w-8 h-8 rounded-full bg-rose-950/50 hover:bg-rose-900/80 border border-rose-800/50 text-rose-300 flex items-center justify-center transition-colors"
          title="Log Out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
