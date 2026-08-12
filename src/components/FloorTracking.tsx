import React, { useState } from 'react';
import { Layers, Plus, CheckCircle2, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import { CuttingReport, SewingDailyEntry, ProductionLine, Order } from '../types';
import { createCuttingReport, createSewingEntry } from '../lib/api';
import { exportSewingReportExcel } from '../lib/excelExport';

interface FloorTrackingProps {
  cuttingReports?: CuttingReport[];
  sewingEntries?: SewingDailyEntry[];
  lines?: ProductionLine[];
  orders?: Order[];
  currentUser?: any;
  onRefreshFloorData?: () => void;
  onAddCuttingReport?: (rep: CuttingReport) => void;
  onAddSewingEntry?: (ent: SewingDailyEntry) => void;
  userRole?: string;
}

export const FloorTracking: React.FC<FloorTrackingProps> = ({
  cuttingReports = [],
  sewingEntries = [],
  lines = [],
  orders = [],
  currentUser,
  onRefreshFloorData = () => {},
  onAddCuttingReport,
  onAddSewingEntry,
  userRole = currentUser?.role || 'super_admin',
}) => {
  const [activeTab, setActiveTab] = useState<'sewing' | 'cutting'>('sewing');
  const [showSewingModal, setShowSewingModal] = useState(false);
  const [showCuttingModal, setShowCuttingModal] = useState(false);

  // Sewing Entry Form State
  const [sewingLineCode, setSewingLineCode] = useState(lines[0]?.lineCode || 'LINE-A1');
  const [sewingPoNumber, setSewingPoNumber] = useState(orders[0]?.poNumber || 'PO-2026-8801');
  const [targetPcs, setTargetPcs] = useState(1000);
  const [actualPcs, setActualPcs] = useState(940);
  const [workingHours, setWorkingHours] = useState(8);

  // Cutting Entry Form State
  const [cuttingLayNumber, setCuttingLayNumber] = useState('LAY-2026-089');
  const [fabricRollCode, setFabricRollCode] = useState('FAB-280-TWILL');
  const [plannedPcs, setPlannedPcs] = useState(1200);
  const [actualCutPcs, setActualCutPcs] = useState(1192);

  const canEdit = ['super_admin', 'line_supervisor', 'production_planner'].includes(userRole);

  const handleCreateSewing = async (e: React.FormEvent) => {
    e.preventDefault();
    const selOrder = orders.find((o) => o.poNumber === sewingPoNumber);
    const eff = Math.min(100, Math.round((actualPcs / targetPcs) * 100));

    try {
      await createSewingEntry({
        date: new Date().toISOString().split('T')[0],
        lineCode: sewingLineCode,
        poNumber: sewingPoNumber,
        styleNumber: selOrder?.styleNumber || 'STY-2026-0142',
        targetPcs: Number(targetPcs),
        actualPcs: Number(actualPcs),
        workingHours: Number(workingHours),
        efficiencyPercentage: eff,
        wipBalancePcs: 450,
        rejectCount: 12,
        supervisorName: 'M. Rahman',
      });

      setShowSewingModal(false);
      onRefreshFloorData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCutting = async (e: React.FormEvent) => {
    e.preventDefault();
    const selOrder = orders.find((o) => o.poNumber === sewingPoNumber);
    const planPcs = Number(plannedPcs) || 1000;
    const actPcs = Number(actualCutPcs) || 0;
    const waste = planPcs > 0 ? Number((((planPcs - actPcs) / planPcs) * 100).toFixed(1)) : 0;

    try {
      await createCuttingReport({
        date: new Date().toISOString().split('T')[0],
        orderId: selOrder?.id || 'ORD-2026-001',
        poNumber: sewingPoNumber,
        styleNumber: selOrder?.styleNumber || 'STY-2026-0142',
        fabricBatchNo: fabricRollCode || 'BAT-320-991',
        fabricIssuedYards: Number(plannedPcs) || 1000,
        panelsCutPcs: Number(actualCutPcs) || 1000,
        wastagePercentage: Math.max(0, waste),
        cutToShipRatio: 1.05,
        operatorId: 'EMP-012',
      });

      setShowCuttingModal(false);
      onRefreshFloorData();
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
            <Layers className="w-5 h-5 text-amber-400" />
            <span>Factory Floor Production Tracking & Output</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time daily entry for fabric lay cutting table reports and sewing line hourly output logs.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => exportSewingReportExcel(sewingEntries)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Export Daily Log (Excel)</span>
          </button>

          {canEdit && (
            <button
              onClick={() => (activeTab === 'sewing' ? setShowSewingModal(true) : setShowCuttingModal(true))}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{activeTab === 'sewing' ? 'Log Sewing Output' : 'Log Cutting Lay'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-800 space-x-4">
        <button
          onClick={() => setActiveTab('sewing')}
          className={`pb-3 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'sewing' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Sewing Floor Daily Entries ({(sewingEntries || []).length})
        </button>
        <button
          onClick={() => setActiveTab('cutting')}
          className={`pb-3 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'cutting' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Cutting Table Reports ({(cuttingReports || []).length})
        </button>
      </div>

      {/* Tab 1: Sewing Output Entries Table */}
      {activeTab === 'sewing' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Sewing Line</th>
                  <th className="px-4 py-3">PO Number</th>
                  <th className="px-4 py-3">Target Pcs</th>
                  <th className="px-4 py-3">Actual Output</th>
                  <th className="px-4 py-3">Line Efficiency</th>
                  <th className="px-4 py-3">WIP Balance</th>
                  <th className="px-4 py-3">Rejects</th>
                  <th className="px-4 py-3">Supervisor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {(sewingEntries || []).map((e) => (
                  <tr key={e.id} className="hover:bg-slate-800/40 font-mono">
                    <td className="px-4 py-3 font-sans text-slate-300">{e.date}</td>
                    <td className="px-4 py-3 font-bold text-amber-400">{e.lineCode}</td>
                    <td className="px-4 py-3 font-semibold text-white">{e.poNumber}</td>
                    <td className="px-4 py-3 text-slate-400">{e.targetPcs} pcs</td>
                    <td className="px-4 py-3 font-bold text-emerald-400">{e.actualPcs} pcs</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                        {e.efficiencyPercentage}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{e.wipBalancePcs} pcs</td>
                    <td className="px-4 py-3 text-red-400 font-bold">{e.rejectCount}</td>
                    <td className="px-4 py-3 font-sans text-slate-400">{e.supervisorName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Tab 2: Cutting Table Lay Reports */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Lay Number</th>
                  <th className="px-4 py-3">PO Number</th>
                  <th className="px-4 py-3">Fabric Roll Code</th>
                  <th className="px-4 py-3">Planned Pcs</th>
                  <th className="px-4 py-3">Actual Cut Pcs</th>
                  <th className="px-4 py-3">Wastage %</th>
                  <th className="px-4 py-3">Table Operator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {(cuttingReports || []).map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40 font-mono">
                    <td className="px-4 py-3 font-sans text-slate-300">{c.date}</td>
                    <td className="px-4 py-3 font-bold text-amber-400">{c.layNumber}</td>
                    <td className="px-4 py-3 font-semibold text-white">{c.poNumber}</td>
                    <td className="px-4 py-3 text-slate-400">{c.fabricRollCode}</td>
                    <td className="px-4 py-3 text-slate-400">{c.plannedPcs} pcs</td>
                    <td className="px-4 py-3 font-bold text-emerald-400">{c.actualCutPcs} pcs</td>
                    <td className="px-4 py-3 text-amber-300 font-bold">{c.wastagePercentage}%</td>
                    <td className="px-4 py-3 font-sans text-slate-400">{c.tableOperatorName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sewing Output Modal Entry */}
      {showSewingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 text-slate-100 shadow-2xl">
            <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-3">
              Log Daily Sewing Line Output
            </h3>

            <form onSubmit={handleCreateSewing} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Sewing Line</label>
                  <select
                    value={sewingLineCode}
                    onChange={(e) => setSewingLineCode(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  >
                    {(lines || []).map((l) => (
                      <option key={l.id} value={l.lineCode}>
                        {l.lineCode} ({l.garmentType})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">PO Number</label>
                  <select
                    value={sewingPoNumber}
                    onChange={(e) => setSewingPoNumber(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  >
                    {(orders || []).map((o) => (
                      <option key={o.id} value={o.poNumber}>
                        {o.poNumber}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Target (Pcs)</label>
                  <input
                    type="number"
                    value={targetPcs}
                    onChange={(e) => setTargetPcs(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Actual (Pcs)</label>
                  <input
                    type="number"
                    value={actualPcs}
                    onChange={(e) => setActualPcs(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 font-mono text-emerald-400 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Hours</label>
                  <input
                    type="number"
                    value={workingHours}
                    onChange={(e) => setWorkingHours(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 font-mono text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowSewingModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  Save Sewing Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
