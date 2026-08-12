import React, { useState } from 'react';
import { Users, Plus, Award, CreditCard, Mail, Phone, MapPin, Globe, CheckCircle2 } from 'lucide-react';
import { Buyer } from '../types';
import { createBuyer } from '../lib/api';

interface BuyerManagementProps {
  buyers?: Buyer[];
  orders?: any[];
  currentUser?: any;
  onRefreshBuyers?: () => void;
  onAddBuyer?: (buyer: Buyer) => void;
  userRole?: string;
}

export const BuyerManagement: React.FC<BuyerManagementProps> = ({
  buyers = [],
  orders = [],
  currentUser,
  onRefreshBuyers = () => {},
  onAddBuyer,
  userRole = currentUser?.role || 'super_admin',
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedBuyer, setSelectedBuyer] = useState<Buyer | null>(buyers[0] || null);

  // Form State for new buyer
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [country, setCountry] = useState('Sweden');
  const [flag, setFlag] = useState('🇸🇪');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [incoterm, setIncoterm] = useState<'FOB' | 'CM' | 'CIF' | 'CFR'>('FOB');
  const [paymentTerms, setPaymentTerms] = useState<'L/C 60 Days' | 'L/C at Sight' | 'T/T 30 Days' | 'Net 45 Days'>('L/C 60 Days');
  const [certifications, setCertifications] = useState('BSCI, OEKO-TEX 100, WRAP Gold');
  const [creditLimitUSD, setCreditLimitUSD] = useState(1000000);

  const canEdit = ['super_admin', 'merchandiser'].includes(userRole);

  const handleCreateBuyer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const certList = certifications.split(',').map((c) => c.trim()).filter(Boolean);
      await createBuyer({
        name,
        code: code.toUpperCase() || name.substring(0, 3).toUpperCase(),
        country,
        flag,
        contactPerson,
        email,
        phone,
        incoterm,
        paymentTerms,
        certifications: certList,
        creditLimitUSD: Number(creditLimitUSD),
      });
      setShowAddModal(false);
      onRefreshBuyers();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Users className="w-5 h-5 text-amber-400" />
            <span>Buyer Management & Overseas Accounts</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Maintain overseas importer profiles, credit limits, incoterms, and mandatory compliance certifications.
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Buyer Profile</span>
          </button>
        )}
      </div>

      {/* Buyer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {(buyers || []).map((buyer) => (
          <div
            key={buyer.id}
            onClick={() => setSelectedBuyer(buyer)}
            className={`p-5 rounded-2xl border transition-all cursor-pointer space-y-4 ${
              selectedBuyer?.id === buyer.id
                ? 'bg-slate-900 border-amber-500/80 shadow-lg ring-1 ring-amber-500/30'
                : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">{buyer.flag}</span>
                <div>
                  <h3 className="font-bold text-sm text-white">{buyer.name}</h3>
                  <div className="text-[11px] text-slate-400">{buyer.country} • Code: {buyer.code}</div>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400 border border-slate-700">
                {buyer.incoterm}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center space-x-2 text-slate-400">
                <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="truncate">{buyer.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-slate-400">
                <CreditCard className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{buyer.paymentTerms}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                <span className="text-[11px] text-slate-400">Credit Limit:</span>
                <span className="font-mono font-bold text-white">${(buyer.creditLimitUSD || 0).toLocaleString()}</span>
              </div>
            </div>

            {/* Compliance Badges */}
            <div className="flex flex-wrap gap-1 pt-1">
              {(buyer.certifications || []).slice(0, 3).map((cert, i) => (
                <span
                  key={i}
                  className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/80"
                >
                  ✓ {cert}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Selected Buyer Profile Deep Dive */}
      {selectedBuyer && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">{selectedBuyer.flag}</span>
              <div>
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <span>{selectedBuyer.name}</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                    {selectedBuyer.code}
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Contact: {selectedBuyer.contactPerson} ({selectedBuyer.email})
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-xs font-mono">
              <div className="text-right">
                <div className="text-slate-400">Active POs</div>
                <div className="text-base font-bold text-amber-400">{selectedBuyer.activeOrdersCount}</div>
              </div>
              <div className="text-right border-l border-slate-800 pl-4">
                <div className="text-slate-400">Compliance Rating</div>
                <div className="text-base font-bold text-emerald-400">{selectedBuyer.rating} / 5.0</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                <CreditCard className="w-4 h-4 text-amber-400" />
                <span>Commercial & Pricing Terms</span>
              </div>
              <div className="text-xs space-y-1 text-slate-300 pt-1">
                <div>Pricing Model: <span className="font-semibold text-white">{selectedBuyer.incoterm}</span></div>
                <div>Payment Terms: <span className="font-semibold text-white">{selectedBuyer.paymentTerms}</span></div>
                <div>Credit Limit: <span className="font-semibold text-emerald-400">${(selectedBuyer.creditLimitUSD || 0).toLocaleString()} USD</span></div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 md:col-span-2">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                <Award className="w-4 h-4 text-emerald-400" />
                <span>Verified Compliance Certifications</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {(selectedBuyer.certifications || []).map((c, i) => (
                  <span
                    key={i}
                    className="text-xs font-semibold px-3 py-1 rounded-lg bg-emerald-950/80 text-emerald-300 border border-emerald-800 flex items-center space-x-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{c}</span>
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 pt-2 italic">
                Audited annually for European & US retail social compliance, worker safety, and environmental standards.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Add Buyer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 text-slate-100 shadow-2xl">
            <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-3">
              Add New Buyer Profile
            </h3>

            <form onSubmit={handleCreateBuyer} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nordic Trend AB"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Buyer Code (3 Letters)</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. NOR"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. Sweden"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Incoterm</label>
                  <select
                    value={incoterm}
                    onChange={(e) => setIncoterm(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="FOB">FOB (Free On Board)</option>
                    <option value="CM">CM (Cost of Making)</option>
                    <option value="CIF">CIF</option>
                    <option value="CFR">CFR</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Payment Terms</label>
                  <select
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="L/C 60 Days">L/C 60 Days</option>
                    <option value="L/C at Sight">L/C at Sight</option>
                    <option value="T/T 30 Days">T/T 30 Days</option>
                    <option value="Net 45 Days">Net 45 Days</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Contact Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sourcing@nordictrend.se"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Credit Limit ($ USD)</label>
                  <input
                    type="number"
                    value={creditLimitUSD}
                    onChange={(e) => setCreditLimitUSD(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Certifications (comma separated)</label>
                <input
                  type="text"
                  value={certifications}
                  onChange={(e) => setCertifications(e.target.value)}
                  placeholder="BSCI, OEKO-TEX 100, WRAP Gold"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  Save Buyer Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
