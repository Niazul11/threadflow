import React from 'react';
import { ShieldCheck, UserCheck, Check, Building, ExternalLink } from 'lucide-react';
import { User, UserRole } from '../types';

interface RoleSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  currentUser: User;
  onSelectUser: (user: User) => void;
}

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  super_admin: 'Full system management, user administration, system config & audit logs.',
  merchandiser: 'Buyer profiles, PO intake, tech packs, costing sheets, sample approvals.',
  production_planner: 'T&A calendar generation, sewing line allocation, capacity planning.',
  line_supervisor: 'Daily floor entries for cutting, sewing output & finishing tallies.',
  qc_inspector: 'Inline QC checks, final AQL 2.5/4.0 inspections, defect logging & root cause.',
  store_officer: 'Fabric rolls & trims stock ledger, GRN entry, reorder threshold alerts.',
  hr_payroll_officer: 'Worker directory, daily attendance check-in/out, monthly wage calculation.',
  finance_officer: 'Costing sheet approval, commercial invoice generation, payment tracking.',
  buyer_user: 'External read-only portal: own company order status, sample approval workflow.',
};

export const RoleSwitcherModal: React.FC<RoleSwitcherModalProps> = ({
  isOpen,
  onClose,
  users,
  currentUser,
  onSelectUser,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl text-slate-100">
        {/* Header */}
        <div className="p-5 bg-[#0F1B3C] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-400">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Switch Role & User Persona</h2>
              <p className="text-xs text-slate-400">
                Select any of the 9 factory roles to test role-based access control (RBAC).
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 text-sm font-semibold"
          >
            ✕
          </button>
        </div>

        {/* User Role Selection Grid */}
        <div className="p-5 max-h-[70vh] overflow-y-auto space-y-3">
          {users.map((user) => {
            const isSelected = user.id === currentUser.id;
            const isBuyer = user.role === 'buyer_user';

            return (
              <div
                key={user.id}
                onClick={() => {
                  onSelectUser(user);
                  onClose();
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-500/80 shadow-md ring-1 ring-amber-500/40'
                    : 'bg-slate-800/50 border-slate-700/80 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-700"
                  />
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-white">{user.name}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase border ${
                          isBuyer
                            ? 'bg-orange-950 text-orange-300 border-orange-800'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {user.role.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {user.email} • {user.department || 'Garment Factory'}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 italic">
                      {ROLE_DESCRIPTIONS[user.role]}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 pl-3">
                  {isSelected ? (
                    <div className="p-1.5 rounded-full bg-amber-500 text-slate-950 font-bold">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  ) : (
                    <span className="text-xs text-amber-400 font-medium hover:underline">Select</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800 text-center text-xs text-slate-400">
          Enforced server-side: Unauthorized routes and restricted buyer data are blocked at API middleware level.
        </div>
      </div>
    </div>
  );
};
