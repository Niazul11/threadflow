import React, { useState } from 'react';
import { CheckCircle, MessageSquare, Send, Plus, Truck, AlertCircle, Clock } from 'lucide-react';
import { Sample, SampleType, SampleStatus } from '../types';
import { createSample, addSampleComment } from '../lib/api';

interface SampleTrackerProps {
  samples?: Sample[];
  styles?: any[];
  buyers?: any[];
  currentUser?: any;
  onRefreshSamples?: () => void;
  onAddSample?: (sample: Sample) => void;
  onUpdateSampleStatus?: (sampleId: string, status: any) => void;
  userRole?: string;
  userName?: string;
}

export const SampleTracker: React.FC<SampleTrackerProps> = ({
  samples = [],
  styles = [],
  buyers = [],
  currentUser,
  onRefreshSamples = () => {},
  onAddSample,
  onUpdateSampleStatus,
  userRole = currentUser?.role || 'super_admin',
  userName = currentUser?.name || 'User',
}) => {
  const [selectedSample, setSelectedSample] = useState<Sample>(samples[0] || null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [statusUpdate, setStatusUpdate] = useState<SampleStatus | ''>('');

  // Form state
  const [poNumber, setPoNumber] = useState('PO-2026-8801');
  const [sampleType, setSampleType] = useState<SampleType>('PP Sample');
  const [courierName, setCourierName] = useState('DHL Express');
  const [courierAwbNumber, setCourierAwbNumber] = useState('7819283741');

  const canEdit = ['super_admin', 'merchandiser', 'qc_inspector', 'buyer_user'].includes(userRole);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedSample) return;

    try {
      const updated = await addSampleComment(
        selectedSample.id,
        commentText,
        userName,
        userRole,
        statusUpdate || undefined
      );
      setSelectedSample(updated);
      setCommentText('');
      setStatusUpdate('');
      onRefreshSamples();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateSample = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSample({
        styleId: 'STY-2026-0142',
        buyerId: 'BUY-001',
        buyerName: 'Nordic Trend AB',
        styleNumber: 'STY-2026-0142',
        sampleType,
        version: 1,
        courierTrackingNo: courierAwbNumber || 'DHL-8899201',
        status: 'Pending',
      });
      setShowAddModal(false);
      onRefreshSamples();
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
            <CheckCircle className="w-5 h-5 text-amber-400" />
            <span>Garment Sample Approval & Revision Tracker</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Track Proto, Fit, Pre-Production (PP), Size-Set, and Shipment sample revisions and buyer feedback loops.
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Dispatch New Sample</span>
          </button>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sample List Column */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            Submitted Samples ({samples.length})
          </div>

          {(samples || []).map((s) => {
            const isSelected = selectedSample?.id === s.id;

            return (
              <div
                key={s.id}
                onClick={() => setSelectedSample(s)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                  isSelected
                    ? 'bg-slate-900 border-amber-500/80 shadow-lg ring-1 ring-amber-500/30'
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-400">{s.poNumber}</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase border ${
                      s.status === 'Approved'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : s.status === 'Rejected'
                        ? 'bg-red-950 text-red-300 border-red-800'
                        : s.status === 'Revision Requested'
                        ? 'bg-amber-950 text-amber-300 border-amber-800'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>

                <div className="font-bold text-sm text-white">{s.sampleType} (v{s.version})</div>
                <div className="text-xs text-slate-400">{s.buyerName} • Style: {s.styleNumber}</div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                  <span className="flex items-center space-x-1">
                    <Truck className="w-3.5 h-3.5 text-amber-400" />
                    <span>{s.courierName}: {s.courierAwbNumber}</span>
                  </span>
                  <span>{(s.comments || []).length} Comments</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Sample Detail & Comment Thread */}
        {selectedSample && (
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-bold text-white">{selectedSample.sampleType} (Version {selectedSample.version})</h3>
                    <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                      {selectedSample.poNumber}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Buyer: {selectedSample.buyerName} • Dispatched: {selectedSample.submissionDate}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full uppercase border ${
                      selectedSample.status === 'Approved'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : selectedSample.status === 'Rejected'
                        ? 'bg-red-950 text-red-300 border-red-800'
                        : 'bg-amber-950 text-amber-300 border-amber-800'
                    }`}
                  >
                    Status: {selectedSample.status}
                  </span>
                </div>
              </div>

              {/* AWB Tracking Info Box */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 text-slate-300">
                  <Truck className="w-4 h-4 text-amber-400" />
                  <span>Courier: <strong className="text-white">{selectedSample?.courierName || 'DHL'}</strong></span>
                  <span>• AWB #: <strong className="text-amber-300 font-mono">{selectedSample?.courierAwbNumber || selectedSample?.courierTrackingNo || 'N/A'}</strong></span>
                </div>
                <span className="text-emerald-400 font-medium">In Transit / Delivered</span>
              </div>

              {/* Buyer & Merchandiser Feedback Thread */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
                  <MessageSquare className="w-4 h-4 text-amber-400" />
                  <span>Technical Comments & Fitting Feedback ({(selectedSample?.comments || []).length})</span>
                </div>

                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {(selectedSample?.comments || []).map((c) => (
                    <div key={c.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-amber-300">{c.authorName} ({c.authorRole})</span>
                        <span className="text-[10px] text-slate-500 font-mono">{c.createdAt}</span>
                      </div>
                      <p className="text-xs text-slate-200">{c.text}</p>
                    </div>
                  ))}

                  {(selectedSample?.comments || []).length === 0 && (
                    <div className="p-4 text-center text-xs text-slate-500 italic">No feedback posted yet.</div>
                  )}
                </div>

                {/* Add Comment & Update Status Form */}
                {canEdit && (
                  <form onSubmit={handlePostComment} className="pt-3 border-t border-slate-800 space-y-3 text-xs">
                    <div>
                      <textarea
                        rows={3}
                        required
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Type fitting review comments, measurements adjustments, or approval notes..."
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-amber-500 placeholder:text-slate-500"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-slate-400">Update Verdict:</span>
                        <select
                          value={statusUpdate}
                          onChange={(e) => setStatusUpdate(e.target.value as any)}
                          className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-lg p-1.5 focus:outline-none focus:border-amber-500"
                        >
                          <option value="">Keep Current Status</option>
                          <option value="Approved">Approve Sample (Pass)</option>
                          <option value="Revision Requested">Request Revision (v+1)</option>
                          <option value="Rejected">Reject Sample</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-md transition-all shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Post Comment & Verdict</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dispatch Sample Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 text-slate-100 shadow-2xl">
            <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-3">
              Dispatch New Garment Sample
            </h3>

            <form onSubmit={handleCreateSample} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">PO Number</label>
                <input
                  type="text"
                  required
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Sample Type</label>
                <select
                  value={sampleType}
                  onChange={(e) => setSampleType(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="Proto Sample">Proto Sample</option>
                  <option value="Fit Sample">Fit Sample</option>
                  <option value="PP Sample">PP Sample (Pre-Production)</option>
                  <option value="Size-Set Sample">Size-Set Sample</option>
                  <option value="Shipment Sample">Shipment Sample</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Courier Service</label>
                  <input
                    type="text"
                    value={courierName}
                    onChange={(e) => setCourierName(e.target.value)}
                    placeholder="DHL / FedEx"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Courier AWB Number</label>
                  <input
                    type="text"
                    value={courierAwbNumber}
                    onChange={(e) => setCourierAwbNumber(e.target.value)}
                    placeholder="e.g. 7819283741"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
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
                  Submit & Log Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
