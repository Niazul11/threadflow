import React from 'react';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Scissors,
  CheckCircle,
  Calendar,
  Layers,
  ClipboardList,
  PackageCheck,
  Ship,
  UserCheck,
  FileCheck2,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { User, UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole?: UserRole;
  currentUser?: User;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  allowedRoles: UserRole[];
  group: 'Commercial' | 'Production' | 'Logistics' | 'Management';
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    allowedRoles: [
      'super_admin',
      'merchandiser',
      'production_planner',
      'line_supervisor',
      'qc_inspector',
      'store_officer',
      'hr_payroll_officer',
      'finance_officer',
    ],
    group: 'Commercial',
  },
  {
    id: 'buyer_portal',
    label: 'Buyer Portal',
    icon: ExternalLink,
    allowedRoles: ['super_admin', 'buyer_user', 'merchandiser'],
    group: 'Commercial',
  },
  {
    id: 'buyers',
    label: 'Buyers & Orders',
    icon: Users,
    allowedRoles: ['super_admin', 'merchandiser', 'finance_officer'],
    group: 'Commercial',
  },
  {
    id: 'orders',
    label: 'Purchase Orders',
    icon: ShoppingBag,
    allowedRoles: ['super_admin', 'merchandiser', 'production_planner', 'finance_officer'],
    group: 'Commercial',
  },
  {
    id: 'styles',
    label: 'Costing & BOM',
    icon: Scissors,
    allowedRoles: ['super_admin', 'merchandiser', 'production_planner', 'finance_officer'],
    group: 'Commercial',
  },
  {
    id: 'samples',
    label: 'Sample Tracker',
    icon: CheckCircle,
    allowedRoles: ['super_admin', 'merchandiser', 'qc_inspector'],
    group: 'Commercial',
  },
  {
    id: 'planning',
    label: 'T&A Calendar',
    icon: Calendar,
    allowedRoles: ['super_admin', 'production_planner', 'merchandiser', 'line_supervisor'],
    group: 'Production',
  },
  {
    id: 'floor',
    label: 'Floor Entry',
    icon: Layers,
    allowedRoles: ['super_admin', 'line_supervisor', 'production_planner', 'qc_inspector'],
    group: 'Production',
  },
  {
    id: 'qc',
    label: 'QC Inspection',
    icon: ClipboardList,
    allowedRoles: ['super_admin', 'qc_inspector', 'line_supervisor', 'merchandiser'],
    group: 'Production',
  },
  {
    id: 'inventory',
    label: 'Inventory',
    icon: PackageCheck,
    allowedRoles: ['super_admin', 'store_officer', 'merchandiser', 'production_planner'],
    group: 'Logistics',
  },
  {
    id: 'shipments',
    label: 'Shipments',
    icon: Ship,
    allowedRoles: ['super_admin', 'finance_officer', 'merchandiser', 'store_officer'],
    group: 'Logistics',
  },
  {
    id: 'hr',
    label: 'HR & Payroll',
    icon: UserCheck,
    allowedRoles: ['super_admin', 'hr_payroll_officer', 'finance_officer'],
    group: 'Management',
  },
  {
    id: 'audit_logs',
    label: 'Audit Log',
    icon: FileCheck2,
    allowedRoles: ['super_admin', 'finance_officer', 'merchandiser'],
    group: 'Management',
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole, currentUser }) => {
  const effectiveRole = userRole || currentUser?.role || 'super_admin';
  const isBuyerUser = effectiveRole === 'buyer_user';
  const groups = ['Commercial', 'Production', 'Logistics', 'Management'] as const;

  const initials = currentUser?.name
    ? currentUser.name
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'SA';

  return (
    <aside className="w-64 h-full bg-[#0F1B3C] text-slate-300 flex flex-col shrink-0 select-none">
      {/* Brand Logo & Title */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-[#E8A33D] rounded-lg flex items-center justify-center font-bold text-white shadow-sm text-sm font-mono">
          TF
        </div>
        <span className="text-xl font-bold text-white tracking-tight">ThreadFlow</span>
      </div>

      {/* Buyer Portal Notice */}
      {isBuyerUser && (
        <div className="mx-4 mb-2 p-3 bg-amber-950/60 border border-amber-800/80 rounded-lg text-xs text-amber-200 flex items-start gap-2">
          <Lock className="w-4 h-4 text-[#E8A33D] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-amber-300">Buyer Portal Restricted</div>
            <div className="text-[10px] text-amber-200/80 mt-0.5">
              Read-only view for assigned buyer account.
            </div>
          </div>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 px-4 space-y-1 mt-2 overflow-y-auto">
        {groups.map((group) => {
          const groupItems = NAV_ITEMS.filter((item) => item.group === group);
          const visibleItems = groupItems.filter((item) => item.allowedRoles.includes(effectiveRole));

          if (visibleItems.length === 0) return null;

          return (
            <div key={group} className="mb-4">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 py-2">
                {group}
              </div>
              <div className="space-y-1">
                {groupItems.map((item) => {
                  const isAllowed = item.allowedRoles.includes(effectiveRole);
                  const isActive = activeTab === item.id;
                  const Icon = item.icon;

                  if (!isAllowed) {
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-600 rounded-md opacity-40 cursor-not-allowed"
                        title="Access Restricted for current role"
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-4 h-4 text-slate-600" />
                          <span>{item.label}</span>
                        </div>
                        <Lock className="w-3 h-3 text-slate-600" />
                      </div>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-md transition-all ${
                        isActive
                          ? 'bg-white/10 text-white font-semibold shadow-sm'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {isActive ? (
                        <span className="w-1.5 h-1.5 bg-[#E8A33D] rounded-full shrink-0" />
                      ) : (
                        <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-white/10 mt-auto">
        <div className="flex items-center gap-3 p-2 bg-slate-800/50 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-slate-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {initials}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-medium text-white truncate">{currentUser?.name || 'Super Admin'}</p>
            <p className="text-[10px] opacity-60 truncate capitalize">{currentUser?.role.replace(/_/g, ' ') || 'Factory Head'}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
