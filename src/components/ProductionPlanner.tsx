import React, { useState } from 'react';
import { Calendar, Layers, Clock, CheckCircle2, FileText, ChevronRight } from 'lucide-react';
import { TACalendarEvent, ProductionLine, Order } from '../types';
import { updateTAEvent } from '../lib/api';
import { generateTaSchedulePDF } from '../lib/pdfExport';

interface ProductionPlannerProps {
  taEvents?: TACalendarEvent[];
  lines?: ProductionLine[];
  orders?: Order[];
  currentUser?: any;
  onRefreshEvents?: () => void;
  onAddTaEvent?: (event: TACalendarEvent) => void;
  userRole?: string;
}

export const ProductionPlanner: React.FC<ProductionPlannerProps> = ({
  taEvents = [],
  lines = [],
  orders = [],
  currentUser,
  onRefreshEvents = () => {},
  onAddTaEvent,
  userRole = currentUser?.role || 'super_admin',
}) => {
  const safeOrders = orders || [];
  const safeTaEvents = taEvents || [];
  const safeLines = lines || [];

  const [selectedPoNumber, setSelectedPoNumber] = useState<string>(safeOrders[0]?.poNumber || 'PO-2026-8801');

  const filteredEvents = safeTaEvents.filter((e) => e.poNumber === selectedPoNumber);
  const selectedOrder = safeOrders.find((o) => o.poNumber === selectedPoNumber);

  const canEdit = ['super_admin', 'production_planner', 'merchandiser'].includes(userRole);

  const handleUpdateStatus = async (eventId: string, newStatus: any) => {
    try {
      await updateTAEvent(eventId, {
        status: newStatus,
        actualDate: newStatus === 'Completed' ? new Date().toISOString().split('T')[0] : undefined,
      });
      onRefreshEvents();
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
            <Calendar className="w-5 h-5 text-amber-400" />
            <span>Time & Action (T&A) Calendar & Line Capacity Planning</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Backward scheduling timeline from ex-factory ship date to yarn spinning, weaving, bulk cutting, and sewing start.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedPoNumber}
            onChange={(e) => setSelectedPoNumber(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 font-mono"
          >
            {safeOrders.map((o) => (
              <option key={o.id} value={o.poNumber}>
                {o.poNumber} — {o.buyerName} ({o.styleName})
              </option>
            ))}
          </select>

          <button
            onClick={() => generateTaSchedulePDF(taEvents, selectedPoNumber)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 shrink-0"
          >
            <FileText className="w-4 h-4 text-amber-400" />
            <span>Export T&A Schedule (PDF)</span>
          </button>
        </div>
      </div>

      {/* Sewing Line Allocations & Capacity Grid */}
      <div>
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 px-1">
          Active Factory Sewing Lines & Operator Allocation ({lines.length} Lines)
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(lines || []).map((line) => (
            <div key={line.id} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-amber-400">{line.lineCode}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {line.garmentType}
                </span>
              </div>

              <div className="text-xs text-slate-300 font-medium">Supervisor: {line.supervisorName}</div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-400 text-[10px]">Operators:</span>
                  <div className="font-bold text-white">{line.numberOfOperators} Workers</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px]">Daily Target:</span>
                  <div className="font-bold text-emerald-400 font-mono">{line.dailyTargetPcs} pcs</div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Efficiency Ratio:</span>
                  <span className="text-amber-400 font-bold font-mono">{line.lineEfficiencyPercentage}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: `${line.lineEfficiencyPercentage}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Backward Timeline Gantt / T&A Calendar View */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Critical Path Milestones for {selectedPoNumber}</h3>
            <p className="text-xs text-slate-400">Order Ex-Factory Target Date: {selectedOrder?.shipDate}</p>
          </div>
          <span className="text-xs text-amber-400 font-mono">{filteredEvents.length} Tasks Scheduled</span>
        </div>

        <div className="space-y-3">
          {filteredEvents.map((evt, idx) => (
            <div
              key={evt.id}
              className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center space-x-3">
                <span className="w-6 h-6 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-mono font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <div>
                  <div className="font-bold text-white text-sm">{evt.milestoneName}</div>
                  <div className="text-[11px] text-slate-400">Responsible: <strong className="text-slate-300">{evt.responsibleDepartment}</strong></div>
                </div>
              </div>

              <div className="flex items-center space-x-6">
                <div className="text-left font-mono">
                  <div className="text-[10px] text-slate-500">Planned Target</div>
                  <div className="text-slate-200 font-semibold">{evt.plannedDate}</div>
                </div>

                <div className="text-left font-mono">
                  <div className="text-[10px] text-slate-500">Actual Date</div>
                  <div className="text-emerald-400 font-semibold">{evt.actualDate || '—'}</div>
                </div>

                {canEdit ? (
                  <select
                    value={evt.status}
                    onChange={(e) => handleUpdateStatus(evt.id, e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-lg p-1.5 focus:outline-none focus:border-amber-500 font-semibold"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Delayed">Delayed</option>
                  </select>
                ) : (
                  <span
                    className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase border ${
                      evt.status === 'Completed'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : evt.status === 'Delayed'
                        ? 'bg-red-950 text-red-300 border-red-800'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {evt.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
