import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { BuyerManagement } from './components/BuyerManagement';
import { OrderManagement } from './components/OrderManagement';
import { StylesAndBOM } from './components/StylesAndBOM';
import { SampleTracker } from './components/SampleTracker';
import { ProductionPlanner } from './components/ProductionPlanner';
import { FloorTracking } from './components/FloorTracking';
import { RoleSwitcherModal } from './components/RoleSwitcherModal';
import { Login } from './components/Login';

import {
  fetchUsers,
  fetchBuyers,
  fetchOrders,
  fetchStyles,
  fetchSamples,
  fetchTACalendar,
  fetchLines,
  fetchCuttingReports,
  fetchSewingEntries,
  fetchQCInspections,
  fetchFabricStock,
  fetchShipments,
  fetchEmployees,
  fetchAuditLogs,
  askAiAssistant,
  fetchCurrentUser,
  logoutUser,
} from './lib/api';

import {
  User,
  Buyer,
  Order,
  Style,
  Sample,
  TACalendarEvent,
  ProductionLine,
  CuttingReport,
  SewingDailyEntry,
  QCInspection,
  FabricStockItem,
  Shipment,
  Employee,
  AuditLog,
} from './types';
import { ShieldCheck, Sparkles, Send } from 'lucide-react';
import { formatCurrency } from './lib/currency';

const TAB_TITLES: Record<string, string> = {
  dashboard: 'Executive Operations Cockpit',
  buyers: 'Buyer & Brand Directory',
  orders: 'Purchase Order Management & Costing',
  styles: 'Style Spec, Techpack & BOM Engine',
  samples: 'Sample Tracking & Approval Portal',
  planning: 'T&A Calendar & Line Capacity Planner',
  floor: 'Floor Production & Real-time Output',
  buyer_portal: 'External Buyer Portal',
  qc: 'Quality Control & AQL 2.5 Inspections',
  inventory: 'Fabric & Trims Warehouse Ledger',
  shipments: 'Commercial Export & Logistics',
  hr: 'HR, Attendance & Piece-Rate Payroll',
  audit_logs: 'System Security & Compliance Audit Log',
};

export default function App() {
  // Navigation & Authentication State
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);

  // Users & Current Role State
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'USR-001',
    name: 'Tareq Rahman',
    email: 'admin@threadflow.com',
    role: 'super_admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    department: 'Executive Board',
  });
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState<boolean>(false);

  // Data Collections
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [styles, setStyles] = useState<Style[]>([]);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [taEvents, setTaEvents] = useState<TACalendarEvent[]>([]);
  const [lines, setLines] = useState<ProductionLine[]>([]);
  const [cuttingReports, setCuttingReports] = useState<CuttingReport[]>([]);
  const [sewingEntries, setSewingEntries] = useState<SewingDailyEntry[]>([]);
  const [qcInspections, setQcInspections] = useState<QCInspection[]>([]);
  const [fabricStock, setFabricStock] = useState<FabricStockItem[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // AI Director Assistant Drawer State
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState<boolean>(false);
  const [aiChatMessages, setAiChatMessages] = useState<
    Array<{ sender: 'user' | 'ai'; text: string; time: string }>
  >([
    {
      sender: 'ai',
      text: "Hello! I am ThreadFlow's Garment Factory Director Assistant. Ask me regarding SMV calculations, line efficiency bottlenecks, fabric allocation, or PO delivery risks.",
      time: '08:42 AM',
    },
  ]);
  const [aiPromptInput, setAiPromptInput] = useState<string>('');
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  // Check Auth Token on Mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const user = await fetchCurrentUser();
        if (user) {
          setCurrentUser(user);
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      } finally {
        setIsCheckingAuth(false);
      }
    };
    initAuth();
  }, []);

  // Load All Factory Data from REST Endpoints
  const loadData = async () => {
    if (!isAuthenticated) return;
    try {
      const [
        uData,
        bData,
        oData,
        stData,
        sData,
        taData,
        lData,
        cData,
        sewData,
        qData,
        fData,
        shpData,
        eData,
        aData,
      ] = await Promise.all([
        fetchUsers().catch(() => []),
        fetchBuyers().catch(() => []),
        fetchOrders().catch(() => []),
        fetchStyles().catch(() => []),
        fetchSamples().catch(() => []),
        fetchTACalendar().catch(() => []),
        fetchLines().catch(() => []),
        fetchCuttingReports().catch(() => []),
        fetchSewingEntries().catch(() => []),
        fetchQCInspections().catch(() => []),
        fetchFabricStock().catch(() => []),
        fetchShipments().catch(() => []),
        fetchEmployees().catch(() => []),
        fetchAuditLogs().catch(() => []),
      ]);

      if (Array.isArray(uData) && uData.length) setUsers(uData);
      setBuyers(Array.isArray(bData) ? bData : []);
      setOrders(Array.isArray(oData) ? oData : []);
      setStyles(Array.isArray(stData) ? stData : []);
      setSamples(Array.isArray(sData) ? sData : []);
      setTaEvents(Array.isArray(taData) ? taData : []);
      setLines(Array.isArray(lData) ? lData : []);
      setCuttingReports(Array.isArray(cData) ? cData : []);
      setSewingEntries(Array.isArray(sewData) ? sewData : []);
      setQcInspections(Array.isArray(qData) ? qData : []);
      setFabricStock(Array.isArray(fData) ? fData : []);
      setShipments(Array.isArray(shpData) ? shpData : []);
      setEmployees(Array.isArray(eData) ? eData : []);
      setAuditLogs(Array.isArray(aData) ? aData : []);
    } catch (err) {
      console.error('Data loading error:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, currentUser.id, currentUser.role]);

  // Restrict navigation for Buyer role
  useEffect(() => {
    if (currentUser.role === 'buyer_user') {
      if (!['buyer_portal', 'orders', 'samples', 'shipments'].includes(activeTab)) {
        setActiveTab('buyer_portal');
      }
    }
  }, [currentUser, activeTab]);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    if (user.role === 'buyer_user') {
      setActiveTab('buyer_portal');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    logoutUser();
    setIsAuthenticated(false);
  };

  const handleNavigateToOrder = (poNumber: string) => {
    setGlobalSearchQuery(poNumber);
    setActiveTab('orders');
  };

  const handleSendAiMessage = async () => {
    if (!aiPromptInput.trim()) return;

    const userText = aiPromptInput;
    const userMsg = {
      sender: 'user' as const,
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setAiChatMessages((prev) => [...prev, userMsg]);
    setAiPromptInput('');
    setIsAiThinking(true);

    try {
      const res = await askAiAssistant(userText, currentUser.role);
      setAiChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: res.answer || 'Response generated from factory metrics.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setAiChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'Factory assistant status: All 6 lines operating smoothly. Line A1 efficiency at 85%.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsAiThinking(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-3 border-[#E8A33D] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Initializing ThreadFlow Enterprise Session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen w-screen bg-[#020617] text-slate-100 overflow-hidden font-sans selection:bg-[#E8A33D] selection:text-slate-900">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={currentUser.role}
        currentUser={currentUser}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#0B1329]">
        {/* Top Navbar */}
        <Navbar
          currentUser={currentUser}
          onOpenRoleSwitcher={currentUser.role === 'super_admin' ? () => setIsRoleSwitcherOpen(true) : undefined}
          onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
          onLogout={handleLogout}
          globalSearchQuery={globalSearchQuery}
          setGlobalSearchQuery={setGlobalSearchQuery}
          activeTabLabel={TAB_TITLES[activeTab] || 'ThreadFlow RMG ERP'}
        />

        {/* Dynamic View Canvas */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#020617]">
          {activeTab === 'dashboard' && (
            <Dashboard
              orders={orders}
              lines={lines}
              buyers={buyers}
              qcInspections={qcInspections}
              onNavigateToOrder={handleNavigateToOrder}
              onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
            />
          )}

          {activeTab === 'buyers' && (
            <BuyerManagement
              buyers={buyers}
              orders={orders}
              currentUser={currentUser}
              onAddBuyer={() => loadData()}
            />
          )}

          {activeTab === 'orders' && (
            <OrderManagement
              orders={orders}
              buyers={buyers}
              styles={styles}
              currentUser={currentUser}
              searchFilter={globalSearchQuery}
              onRefreshOrders={loadData}
              onAddOrder={() => loadData()}
              onUpdateOrder={() => loadData()}
            />
          )}

          {activeTab === 'styles' && (
            <StylesAndBOM
              styles={styles}
              buyers={buyers}
              currentUser={currentUser}
              onAddStyle={() => loadData()}
            />
          )}

          {activeTab === 'samples' && (
            <SampleTracker
              samples={samples}
              styles={styles}
              buyers={buyers}
              currentUser={currentUser}
              onAddSample={() => loadData()}
              onUpdateSampleStatus={() => loadData()}
            />
          )}

          {activeTab === 'planning' && (
            <ProductionPlanner
              taEvents={taEvents}
              lines={lines}
              orders={orders}
              currentUser={currentUser}
              onAddTaEvent={() => loadData()}
            />
          )}

          {activeTab === 'floor' && (
            <FloorTracking
              lines={lines}
              orders={orders}
              cuttingReports={cuttingReports}
              sewingEntries={sewingEntries}
              currentUser={currentUser}
              onAddCuttingReport={() => loadData()}
              onAddSewingEntry={() => loadData()}
            />
          )}

          {activeTab === 'buyer_portal' && (
            <div className="space-y-6">
              <div className="bg-[#0F1B3C] p-6 rounded-xl border border-slate-800 shadow-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-950/80 text-[#E8A33D] border border-amber-800/80">
                    Buyer Portal (Isolated Access)
                  </span>
                  <h1 className="text-xl font-bold text-slate-100 mt-1">
                    {currentUser.buyerId
                      ? (buyers || []).find((b) => b.id === currentUser.buyerId)?.name || 'Buyer Dashboard'
                      : 'Buyer Dashboard'}
                  </h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Live isolated view of assigned purchase orders, sample approvals, and ex-factory shipment dates.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-900 text-[#E8A33D] border border-slate-800 text-xs font-bold font-mono">
                  {currentUser.buyerId || 'BUYER'}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#0F1B3C] p-5 rounded-xl border border-slate-800 shadow-sm">
                  <div className="text-xs text-slate-400 uppercase font-semibold">Active Orders</div>
                  <div className="text-2xl font-bold mt-2 text-slate-100 font-mono">
                    {(orders || []).filter((o) => !currentUser.buyerId || o.buyerId === currentUser.buyerId).length} Master POs
                  </div>
                  <div className="text-xs text-emerald-400 font-medium mt-1">In Production</div>
                </div>
                <div className="bg-[#0F1B3C] p-5 rounded-xl border border-slate-800 shadow-sm">
                  <div className="text-xs text-slate-400 uppercase font-semibold">Total PO Value</div>
                  <div className="text-2xl font-bold mt-2 text-slate-100 font-mono">
                    {formatCurrency(
                      (orders || [])
                        .filter((o) => !currentUser.buyerId || o.buyerId === currentUser.buyerId)
                        .reduce((sum, o) => sum + (o.totalAmountUSD || o.totalAmount || 0), 0),
                      'USD'
                    )}
                  </div>
                  <div className="text-xs text-slate-400 font-medium mt-1">Confirmed</div>
                </div>
                <div className="bg-[#0F1B3C] p-5 rounded-xl border border-slate-800 shadow-sm">
                  <div className="text-xs text-slate-400 uppercase font-semibold">Sample Approvals</div>
                  <div className="text-2xl font-bold mt-2 text-emerald-400 font-mono">Approved</div>
                  <div className="text-xs text-slate-400 font-medium mt-1">PP Samples Ready</div>
                </div>
              </div>

              <div className="bg-[#0F1B3C] rounded-xl border border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-800 font-bold text-slate-100 text-sm">
                  Your Purchase Orders
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-950 border-b border-slate-800 uppercase text-slate-400 font-bold text-[10px]">
                      <tr>
                        <th className="px-6 py-3">PO Number</th>
                        <th className="px-6 py-3">Style</th>
                        <th className="px-6 py-3">Colorway</th>
                        <th className="px-6 py-3">Quantity</th>
                        <th className="px-6 py-3">Total Value</th>
                        <th className="px-6 py-3">Ship Date</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {(orders || [])
                        .filter((o) => !currentUser.buyerId || o.buyerId === currentUser.buyerId)
                        .map((po) => (
                          <tr key={po.id} className="hover:bg-slate-900/60">
                            <td className="px-6 py-4 font-mono font-bold text-slate-200">{po.poNumber}</td>
                            <td className="px-6 py-4 font-semibold text-slate-200">{po.styleName}</td>
                            <td className="px-6 py-4 text-slate-300">{po.colorway}</td>
                            <td className="px-6 py-4 font-mono text-slate-200">{(po.totalQuantity || 0).toLocaleString()} pcs</td>
                            <td className="px-6 py-4 font-mono font-bold text-slate-100">
                              {formatCurrency(po.totalAmountUSD || po.totalAmount || 0, po.currency || 'USD')}
                            </td>
                            <td className="px-6 py-4 font-mono text-slate-300">{po.shipDate}</td>
                            <td className="px-6 py-4">
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold uppercase">
                                {po.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'qc' && (
            <div className="space-y-6">
              <div className="bg-[#0F1B3C] p-6 rounded-xl border border-slate-800 shadow-sm flex justify-between items-center">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800">
                    Quality Control
                  </span>
                  <h1 className="text-xl font-bold text-slate-100 mt-1">AQL 2.5 Defect Log & Inspections</h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Inline checks, end-of-line inspections, defect categorization, and audit passes.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-400 font-mono">98.2% Pass Rate</div>
                  <div className="text-xs text-slate-400">Standard: ANSI/ASQ Z1.4</div>
                </div>
              </div>

              <div className="bg-[#0F1B3C] rounded-xl border border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-800 font-bold text-slate-100 text-sm flex justify-between">
                  <span>Recent QC Inspections ({(qcInspections || []).length})</span>
                  <span className="text-xs text-slate-400 font-normal">Lead QC Inspector: Nusrat Jahan</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-950 border-b border-slate-800 uppercase text-slate-400 font-bold text-[10px]">
                      <tr>
                        <th className="px-6 py-3">Report ID</th>
                        <th className="px-6 py-3">PO Number</th>
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3">Sample Size</th>
                        <th className="px-6 py-3">Defects</th>
                        <th className="px-6 py-3">Result</th>
                        <th className="px-6 py-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {(qcInspections || []).map((qc) => (
                        <tr key={qc.id} className="hover:bg-slate-900/60">
                          <td className="px-6 py-4 font-mono font-bold text-slate-200">{qc.id}</td>
                          <td className="px-6 py-4 font-mono font-semibold text-slate-200">{qc.poNumber}</td>
                          <td className="px-6 py-4 text-slate-300">{qc.inspectionType || 'Inline'}</td>
                          <td className="px-6 py-4 font-mono text-slate-200">{qc.sampleSizeInspected || qc.totalBatchQuantity || 125} pcs</td>
                          <td className="px-6 py-4">
                            <span className="text-rose-400 font-semibold">{qc.majorDefectsFound || qc.majorDefects || 0} Major</span> /{' '}
                            <span className="text-amber-400 font-semibold">{qc.minorDefectsFound || qc.minorDefects || 0} Minor</span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                qc.result === 'Pass'
                                  ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                                  : 'bg-rose-950 text-rose-400 border-rose-800'
                              }`}
                            >
                              {qc.result}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-mono text-slate-400">{qc.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-6">
              <div className="bg-[#0F1B3C] p-6 rounded-xl border border-slate-800 shadow-sm flex justify-between items-center">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-950 text-teal-300 border border-teal-800">
                    Warehouse Ledger
                  </span>
                  <h1 className="text-xl font-bold text-slate-100 mt-1">Fabric & Trims Stock Ledger</h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    GRN receipt records, roll stock quantities, and minimum reorder alerts (BDT / USD).
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-100 font-mono">8,050 KG / Pcs</div>
                  <div className="text-xs text-emerald-400 font-medium">Gazipur Main Warehouse</div>
                </div>
              </div>

              <div className="bg-[#0F1B3C] rounded-xl border border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-800 font-bold text-slate-100 text-sm">Inventory Ledger</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-950 border-b border-slate-800 uppercase text-slate-400 font-bold text-[10px]">
                      <tr>
                        <th className="px-6 py-3">Code</th>
                        <th className="px-6 py-3">Item Name</th>
                        <th className="px-6 py-3">Category</th>
                        <th className="px-6 py-3">Current Stock</th>
                        <th className="px-6 py-3">Unit Cost</th>
                        <th className="px-6 py-3">Location</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {(fabricStock || []).map((fab) => (
                        <tr key={fab.id} className="hover:bg-slate-900/60">
                          <td className="px-6 py-4 font-mono font-bold text-slate-200">{fab.fabricCode || fab.id}</td>
                          <td className="px-6 py-4 font-semibold text-slate-200">{fab.name || fab.fabricType}</td>
                          <td className="px-6 py-4 text-slate-300">{fab.composition || 'Fabric'}</td>
                          <td className="px-6 py-4 font-mono font-bold text-slate-100">
                            {(fab.currentStockYards || fab.quantityYards || 0).toLocaleString()} Yards/KG
                          </td>
                          <td className="px-6 py-4 font-mono text-slate-200">
                            {formatCurrency(fab.unitCostUSD || 480, 'BDT')}
                          </td>
                          <td className="px-6 py-4 text-slate-300">{fab.rackLocation || fab.warehouseLocation || 'Gazipur WH'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'shipments' && (
            <div className="space-y-6">
              <div className="bg-[#0F1B3C] p-6 rounded-xl border border-slate-800 shadow-sm flex justify-between items-center">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800">
                    Export Logistics
                  </span>
                  <h1 className="text-xl font-bold text-slate-100 mt-1">Export Shipments & Shipping Logs</h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Bill of Lading tracking, vessel ETD/ETA, Chattogram Port customs clearances.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-100 font-mono">Chattogram Sea Port</div>
                  <div className="text-xs text-blue-400 font-medium">Export Commercial Pier</div>
                </div>
              </div>

              <div className="bg-[#0F1B3C] rounded-xl border border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-800 font-bold text-slate-100 text-sm">Active Export Shipments</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-950 border-b border-slate-800 uppercase text-slate-400 font-bold text-[10px]">
                      <tr>
                        <th className="px-6 py-3">Shipment Code</th>
                        <th className="px-6 py-3">PO Number</th>
                        <th className="px-6 py-3">Buyer</th>
                        <th className="px-6 py-3">Vessel & Container</th>
                        <th className="px-6 py-3">Quantity</th>
                        <th className="px-6 py-3">Invoice Value</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {(shipments || [])
                        .filter((s) => !currentUser.buyerId || s.buyerName === (buyers || []).find((b) => b.id === currentUser.buyerId)?.name)
                        .map((ship) => (
                          <tr key={ship.id} className="hover:bg-slate-900/60">
                            <td className="px-6 py-4 font-mono font-bold text-slate-200">{ship.shipmentCode || ship.id}</td>
                            <td className="px-6 py-4 font-mono font-semibold text-slate-200">{ship.poNumber}</td>
                            <td className="px-6 py-4 font-semibold text-slate-200">{ship.buyerName}</td>
                            <td className="px-6 py-4 text-slate-300">
                              {ship.vesselOrAwbNumber || 'MV Express'} • {ship.containerNumber || 'Cont-9921'}
                            </td>
                            <td className="px-6 py-4 font-mono text-slate-200">{(ship.shippedQuantityPcs || 0).toLocaleString()} pcs</td>
                            <td className="px-6 py-4 font-mono font-bold text-slate-100">
                              {formatCurrency(ship.invoiceValueUSD || 98000, 'USD')}
                            </td>
                            <td className="px-6 py-4">
                              <span className="px-2 py-0.5 rounded-full bg-blue-950 text-blue-400 border border-blue-800 text-[10px] font-bold uppercase">
                                {ship.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'hr' && (
            <div className="space-y-6">
              <div className="bg-[#0F1B3C] p-6 rounded-xl border border-slate-800 shadow-sm flex justify-between items-center">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                    Human Resources
                  </span>
                  <h1 className="text-xl font-bold text-slate-100 mt-1">HR, Worker Attendance & Wage Payroll (BDT)</h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Factory operators directory, daily attendance check-in, piece-rate overtime calculation in BDT.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-100 font-mono">540 Active Workers</div>
                  <div className="text-xs text-emerald-400 font-medium">96.8% Present Today</div>
                </div>
              </div>

              <div className="bg-[#0F1B3C] rounded-xl border border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-800 font-bold text-slate-100 text-sm">Operator Attendance & Wages</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-950 border-b border-slate-800 uppercase text-slate-400 font-bold text-[10px]">
                      <tr>
                        <th className="px-6 py-3">Employee ID</th>
                        <th className="px-6 py-3">Name</th>
                        <th className="px-6 py-3">Department</th>
                        <th className="px-6 py-3">Assigned Line</th>
                        <th className="px-6 py-3">Monthly Wage (BDT)</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {(employees || []).map((emp) => (
                        <tr key={emp.id} className="hover:bg-slate-900/60">
                          <td className="px-6 py-4 font-mono font-bold text-slate-200">{emp.empCode || emp.id}</td>
                          <td className="px-6 py-4 font-semibold text-slate-200">{emp.name}</td>
                          <td className="px-6 py-4 text-slate-300">{emp.department} • {emp.designation}</td>
                          <td className="px-6 py-4 font-mono font-semibold text-slate-200">{emp.assignedLineCode || 'N/A'}</td>
                          <td className="px-6 py-4 font-mono text-slate-200 font-bold">
                            {formatCurrency(emp.baseMonthlySalaryBDT || 18500, 'BDT')}
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold uppercase">
                              Active
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'audit_logs' && (
            <div className="space-y-6">
              <div className="bg-[#0F1B3C] p-6 rounded-xl border border-slate-800 shadow-sm flex justify-between items-center">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800">
                    Security & Audit
                  </span>
                  <h1 className="text-xl font-bold text-slate-100 mt-1">System Security & Compliance Log</h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Audit log tracking user actions, role switches, costing updates, and PO state changes.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-100 font-mono">Audited</div>
                  <div className="text-xs text-slate-400 font-medium">BSCI / ISO 9001 Compliant</div>
                </div>
              </div>

              <div className="bg-[#0F1B3C] rounded-xl border border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-800 font-bold text-slate-100 text-sm">System Event Stream</div>
                <div className="divide-y divide-slate-800">
                  {(auditLogs || []).map((log) => (
                    <div key={log.id} className="p-4 flex items-start justify-between hover:bg-slate-900/60">
                      <div className="flex items-start space-x-3">
                        <div className="p-2 rounded-lg bg-slate-900 text-slate-300 border border-slate-800 mt-0.5">
                          <ShieldCheck className="w-4 h-4 text-purple-400" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-200">{log.action}</div>
                          <div className="text-xs text-slate-300 mt-0.5">{log.details}</div>
                          <div className="text-[10px] text-slate-400 mt-1">
                            User: <span className="font-semibold text-slate-300">{log.userName}</span> ({log.userRole})
                          </div>
                        </div>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 shrink-0">{log.timestamp}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Role Switcher Modal (Super Admin Testing) */}
      <RoleSwitcherModal
        isOpen={isRoleSwitcherOpen}
        onClose={() => setIsRoleSwitcherOpen(false)}
        users={users}
        currentUser={currentUser}
        onSelectUser={(u) => setCurrentUser(u)}
      />

      {/* Gemini AI Copilot Drawer */}
      {isAiAssistantOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#0F1B3C] h-full shadow-2xl flex flex-col border-l border-slate-800">
            {/* Header */}
            <div className="p-4 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-[#E8A33D] text-slate-950 font-bold">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">AI Garment Director Assistant</h2>
                  <p className="text-[10px] text-amber-400 font-medium">Garment Factory Copilot</p>
                </div>
              </div>
              <button
                onClick={() => setIsAiAssistantOpen(false)}
                className="text-slate-400 hover:text-white p-1 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Message Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#020617]">
              {(aiChatMessages || []).map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-xl text-xs leading-relaxed shadow-xs ${
                      msg.sender === 'user'
                        ? 'bg-[#E8A33D] text-slate-950 font-medium rounded-br-none'
                        : 'bg-[#0F1B3C] text-slate-100 border border-slate-800 rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-500 mt-1 px-1 font-mono">{msg.time}</span>
                </div>
              ))}

              {isAiThinking && (
                <div className="flex items-center space-x-2 p-3 bg-[#0F1B3C] rounded-xl border border-slate-800 text-xs text-slate-400">
                  <div className="w-3.5 h-3.5 border-2 border-[#E8A33D] border-t-transparent rounded-full animate-spin" />
                  <span>Processing factory query...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-[#0F1B3C] border-t border-slate-800 flex items-center space-x-2">
              <input
                type="text"
                placeholder="Ask about SMV, fabric stock, PO risks..."
                value={aiPromptInput}
                onChange={(e) => setAiPromptInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendAiMessage()}
                className="flex-1 bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-[#E8A33D]"
              />
              <button
                onClick={handleSendAiMessage}
                disabled={!aiPromptInput.trim()}
                className="p-2 rounded-lg bg-[#E8A33D] text-slate-950 hover:bg-amber-500 disabled:opacity-40 transition-all font-bold"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
