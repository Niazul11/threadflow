import React, { useState } from 'react';
import { ShoppingBag, Plus, Filter, Kanban, List, CheckCircle2, Ship, Clock, AlertCircle } from 'lucide-react';
import { Order, Buyer, Style, OrderStatus, SizeBreakdown } from '../types';
import { createOrder, updateOrder } from '../lib/api';
import { generateCommercialInvoicePDF } from '../lib/pdfExport';

interface OrderManagementProps {
  orders?: Order[];
  buyers?: Buyer[];
  styles?: Style[];
  currentUser?: any;
  searchFilter?: string;
  onRefreshOrders?: () => void;
  onAddOrder?: (newOrder: Order) => void;
  onUpdateOrder?: (updatedOrder: Order) => void;
  userRole?: string;
}

const KANBAN_STAGES: OrderStatus[] = ['Pending', 'Confirmed', 'In Production', 'QC', 'Shipped', 'Delivered'];

export const OrderManagement: React.FC<OrderManagementProps> = ({
  orders = [],
  buyers = [],
  styles = [],
  currentUser,
  searchFilter = '',
  onRefreshOrders = () => {},
  onAddOrder,
  onUpdateOrder,
  userRole = currentUser?.role || 'super_admin',
}) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Filter State
  const [filterBuyer, setFilterBuyer] = useState<string>('ALL');

  // Form State
  const [poNumber, setPoNumber] = useState('');
  const [buyerId, setBuyerId] = useState(buyers[0]?.id || 'BUY-001');
  const [styleId, setStyleId] = useState(styles[0]?.id || 'STY-2026-0142');
  const [colorway, setColorway] = useState('Navy Blue');
  const [unitPriceUSD, setUnitPriceUSD] = useState(11.2);
  const [pricingModel, setPricingModel] = useState<'FOB' | 'CM'>('FOB');
  const [shipDate, setShipDate] = useState('2026-09-15');
  const [destinationPort, setDestinationPort] = useState('Gothenburg, Sweden');
  const [shippingMode, setShippingMode] = useState<'Sea' | 'Air'>('Sea');

  // Size Breakdown Matrix
  const [sizes, setSizes] = useState<SizeBreakdown>({
    XS: 500,
    S: 1500,
    M: 2500,
    L: 2000,
    XL: 1000,
    XXL: 500,
  });

  const totalQuantity = Object.values(sizes).reduce<number>((a, b) => a + Number(b || 0), 0);
  const totalAmountUSD = Number(totalQuantity) * Number(unitPriceUSD || 0);

  const canEdit = ['super_admin', 'merchandiser', 'production_planner'].includes(userRole);

  const safeOrders = orders || [];
  const filteredOrders = safeOrders.filter((o) => {
    if (!o) return false;
    if (filterBuyer !== 'ALL' && o.buyerId !== filterBuyer) return false;
    if (searchFilter) {
      const q = searchFilter.toLowerCase();
      const matchPo = o.poNumber?.toLowerCase().includes(q);
      const matchStyle = o.styleName?.toLowerCase().includes(q);
      const matchColor = o.colorway?.toLowerCase().includes(q);
      if (!matchPo && !matchStyle && !matchColor) return false;
    }
    return true;
  });

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const selBuyer = buyers.find((b) => b.id === buyerId);
    const selStyle = styles.find((s) => s.id === styleId);

    try {
      await createOrder({
        poNumber: poNumber || `PO-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        buyerId,
        buyerName: selBuyer?.name || 'Nordic Trend AB',
        styleId,
        styleNumber: selStyle?.styleNumber || 'STY-2026-0142',
        styleName: selStyle?.name || 'Premium Heavyweight Hoodie',
        colorway,
        totalQuantity,
        sizeBreakdown: sizes,
        unitPriceUSD: Number(unitPriceUSD),
        totalAmountUSD,
        pricingModel,
        orderDate: new Date().toISOString().split('T')[0],
        shipDate,
        destinationPort,
        shippingMode,
        status: 'Pending',
      });

      setShowCreateModal(false);
      onRefreshOrders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await updateOrder(orderId, { status: newStatus });
      onRefreshOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <span>Master Purchase Order (PO) Management</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Order lifecycle Kanban pipeline from PO booking to packing, QC release, and port shipment.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* View Toggle */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1 transition-all ${
                viewMode === 'kanban' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1 transition-all ${
                viewMode === 'list' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
          </div>

          {/* Filter */}
          <select
            value={filterBuyer}
            onChange={(e) => setFilterBuyer(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Buyers</option>
            {(buyers || []).map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          {canEdit && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New PO Booking</span>
            </button>
          )}
        </div>
      </div>

      {/* Kanban Pipeline View */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto pb-4">
          {KANBAN_STAGES.map((stage) => {
            const stageOrders = filteredOrders.filter((o) => o.status === stage);

            return (
              <div key={stage} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 flex flex-col min-h-[500px]">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">{stage}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-amber-400 border border-slate-700 font-semibold">
                    {stageOrders.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1">
                  {stageOrders.map((po) => (
                    <div
                      key={po.id}
                      onClick={() => setSelectedOrder(po)}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/60 transition-all cursor-pointer space-y-2 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-amber-400">{po.poNumber}</span>
                        <span className="text-[10px] text-slate-400">{po.shippingMode}</span>
                      </div>

                      <div className="text-xs font-bold text-white truncate">{po.styleName}</div>
                      <div className="text-[11px] text-slate-400">{po.buyerName}</div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                        <span className="font-mono text-slate-300">{(po.totalQuantity || 0).toLocaleString()} pcs</span>
                        <span className="font-mono font-bold text-emerald-400">${(po.totalAmountUSD || 0).toLocaleString()}</span>
                      </div>

                      {/* Delay Risk Badge */}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-slate-500">Ex-Fac: {po.shipDate}</span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase border ${
                            po.delayRisk === 'Low'
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                              : po.delayRisk === 'Medium'
                              ? 'bg-amber-950 text-amber-300 border-amber-800'
                              : 'bg-red-950 text-red-300 border-red-800'
                          }`}
                        >
                          {po.delayRisk}
                        </span>
                      </div>
                    </div>
                  ))}

                  {stageOrders.length === 0 && (
                    <div className="h-32 flex items-center justify-center text-[11px] text-slate-600 italic">
                      No POs in {stage}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Tabular List View */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">PO Number</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Style</th>
                  <th className="px-4 py-3">Quantity</th>
                  <th className="px-4 py-3">FOB Unit Price</th>
                  <th className="px-4 py-3">Total Value</th>
                  <th className="px-4 py-3">Ship Date</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-amber-400">{po.poNumber}</td>
                    <td className="px-4 py-3 font-medium text-white">{po.buyerName}</td>
                    <td className="px-4 py-3">{po.styleName} ({po.styleNumber})</td>
                    <td className="px-4 py-3 font-mono">{(po.totalQuantity || 0).toLocaleString()} pcs</td>
                    <td className="px-4 py-3 font-mono">${(po.unitPriceUSD || 0).toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-400">${(po.totalAmountUSD || 0).toLocaleString()}</td>
                    <td className="px-4 py-3 font-mono">{po.shipDate}</td>
                    <td className="px-4 py-3 text-slate-400">{po.destinationPort}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-slate-800 text-amber-300 border border-slate-700">
                        {po.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        onClick={() => setSelectedOrder(po)}
                        className="text-amber-400 hover:text-amber-300 font-medium"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PO Detail Drawer Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl p-6 space-y-5 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl font-bold font-mono text-amber-400">{selectedOrder.poNumber}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                    {selectedOrder.pricingModel} Model
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Buyer: <span className="text-white font-semibold">{selectedOrder.buyerName}</span> • Destination: {selectedOrder.destinationPort}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => generateCommercialInvoicePDF(selectedOrder)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700"
                >
                  Generate Invoice PDF
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Stage Controls */}
            {canEdit && (
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">Advance Order Stage:</span>
                <div className="flex flex-wrap gap-1.5">
                  {KANBAN_STAGES.map((stg) => (
                    <button
                      key={stg}
                      onClick={() => handleUpdateStatus(selectedOrder.id, stg)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                        selectedOrder.status === stg
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {stg}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Breakdown Matrix Display */}
            <div>
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Order Size Breakdown (Total: {(selectedOrder.totalQuantity || 0).toLocaleString()} pcs)
              </div>
              <div className="grid grid-cols-6 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-center text-xs">
                {Object.entries(selectedOrder.sizeBreakdown || {}).map(([sz, qty]) => (
                  <div key={sz} className="p-2 rounded bg-slate-900 border border-slate-800">
                    <div className="text-slate-400 font-bold">{sz}</div>
                    <div className="font-mono text-white font-semibold mt-1">{(qty || 0).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-slate-400">Total Order Amount:</div>
                <div className="text-lg font-mono font-bold text-emerald-400">
                  ${(selectedOrder.totalAmountUSD || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
                </div>
                <div className="text-[11px] text-slate-500">Unit Price: ${(selectedOrder.unitPriceUSD || 0).toFixed(2)} / pc</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-slate-400">Production Completion:</div>
                <div className="text-lg font-mono font-bold text-amber-400">
                  {(selectedOrder.completedQuantity || 0).toLocaleString()} / {(selectedOrder.totalQuantity || 0).toLocaleString()} pcs
                </div>
                <div className="text-[11px] text-slate-500">
                  Passed QC: {(selectedOrder.passedQcQuantity || 0).toLocaleString()} pcs
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New PO Modal Wizard */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 space-y-4 text-slate-100 shadow-2xl max-h-[85vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-3">
              Book New Master Purchase Order (PO)
            </h3>

            <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">PO Number</label>
                  <input
                    type="text"
                    value={poNumber}
                    onChange={(e) => setPoNumber(e.target.value)}
                    placeholder="e.g. PO-2026-9500"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Select Buyer</label>
                  <select
                    value={buyerId}
                    onChange={(e) => setBuyerId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    {(buyers || []).map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.country})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Select Style</label>
                  <select
                    value={styleId}
                    onChange={(e) => setStyleId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    {(styles || []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.styleNumber})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Colorway</label>
                  <input
                    type="text"
                    value={colorway}
                    onChange={(e) => setColorway(e.target.value)}
                    placeholder="e.g. Navy Blue"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Size Matrix Inputs */}
              <div>
                <label className="block font-semibold text-amber-400 mb-1 uppercase tracking-wider text-[11px]">
                  Size Quantity Breakdown Matrix
                </label>
                <div className="grid grid-cols-6 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  {(['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const).map((sz) => (
                    <div key={sz}>
                      <span className="block text-[10px] text-slate-400 font-bold mb-1 text-center">{sz}</span>
                      <input
                        type="number"
                        min="0"
                        value={sizes[sz]}
                        onChange={(e) => setSizes({ ...sizes, [sz]: Number(e.target.value) })}
                        className="w-full bg-slate-800 border border-slate-700 rounded text-center p-1 font-mono text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-1 text-right text-[11px] text-slate-400 font-mono">
                  Calculated Total: <span className="text-amber-400 font-bold">{(totalQuantity || 0).toLocaleString()} pcs</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Unit FOB Price ($)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={unitPriceUSD}
                    onChange={(e) => setUnitPriceUSD(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Pricing Model</label>
                  <select
                    value={pricingModel}
                    onChange={(e) => setPricingModel(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="FOB">FOB (Free On Board)</option>
                    <option value="CM">CM (Cost of Making)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Ex-Factory Ship Date</label>
                  <input
                    type="date"
                    value={shipDate}
                    onChange={(e) => setShipDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Destination Port</label>
                  <input
                    type="text"
                    value={destinationPort}
                    onChange={(e) => setDestinationPort(e.target.value)}
                    placeholder="e.g. Gothenburg, Sweden"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Shipping Mode</label>
                  <select
                    value={shippingMode}
                    onChange={(e) => setShippingMode(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Sea">Sea Port (Chattogram)</option>
                    <option value="Air">Air Express (Dhaka Airport)</option>
                  </select>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-semibold">Total PO Value (USD):</span>
                <span className="text-base font-mono font-bold text-emerald-400">
                  ${(totalAmountUSD || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
                </span>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  Book PO Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
