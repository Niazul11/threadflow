import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  ShoppingBag,
  TrendingUp,
  Percent,
  FileSpreadsheet,
  Sparkles,
  ArrowUpRight,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import { Order, ProductionLine, Buyer, QCInspection, DelayRiskPrediction } from '../types';
import { exportOrdersExcel } from '../lib/excelExport';
import { predictDelayRisk } from '../lib/api';
import { useTheme } from '../context/ThemeContext';

interface DashboardProps {
  orders?: Order[];
  lines?: ProductionLine[];
  buyers?: Buyer[];
  qcInspections?: QCInspection[];
  onOpenAiAssistant?: () => void;
  onNavigateToOrder?: (poNumber: string) => void;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export const Dashboard: React.FC<DashboardProps> = ({
  orders = [],
  lines = [],
  buyers = [],
  qcInspections = [],
  onOpenAiAssistant = () => {},
  onNavigateToOrder = (_poNumber: string) => {},
}) => {
  const [selectedPoForAi, setSelectedPoForAi] = useState<string>('PO-2026-8801');
  const [aiPrediction, setAiPrediction] = useState<DelayRiskPrediction | null>(null);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const { isDark } = useTheme();

  const safeOrders = orders || [];
  const safeLines = lines || [];
  const safeBuyers = buyers || [];
  const safeQcInspections = qcInspections || [];

  // Compute Factory KPIs
  const totalActiveOrders = safeOrders.filter((o) => o.status !== 'Shipped' && o.status !== 'Delivered').length;
  const totalFobValueUSD = safeOrders.reduce((acc, o) => acc + (o.totalAmountUSD || 0), 0);

  const avgLineEfficiency = Math.round(
    safeLines.reduce((acc, l) => acc + (l.lineEfficiencyPercentage || 0), 0) / (safeLines.length || 1)
  );

  const onTimeShipmentRate = 96.2; // Based on historical shipments
  const avgFabricUtilization = 94.8; // % utilization

  // Chart Data Preparation
  const lineEfficiencyData = safeLines.map((l) => ({
    line: l.lineCode,
    Actual: l.lineEfficiencyPercentage,
    Target: 80,
    Operators: l.numberOfOperators,
  }));

  const buyerProfitabilityData = safeBuyers.map((b) => {
    const buyerOrders = safeOrders.filter((o) => o.buyerId === b.id);
    const val = buyerOrders.reduce((sum, o) => sum + (o.totalAmountUSD || 0), 0);
    return {
      name: b.name ? b.name.split(' ')[0] : 'Buyer', // short name
      value: val,
      fullName: b.name || '',
      orderCount: buyerOrders.length,
    };
  });

  const dailyTrendData = [
    { date: 'Aug 05', Output: 5200, Target: 6000 },
    { date: 'Aug 06', Output: 5600, Target: 6000 },
    { date: 'Aug 07', Output: 5900, Target: 6000 },
    { date: 'Aug 08', Output: 6100, Target: 6000 },
    { date: 'Aug 09', Output: 5850, Target: 6000 },
    { date: 'Aug 10', Output: 6300, Target: 6000 },
    { date: 'Aug 11', Output: 6020, Target: 6000 },
  ];

  // Run AI Delay Risk Predictor
  const handleRunAiPrediction = async () => {
    setLoadingAi(true);
    try {
      const pred = await predictDelayRisk(selectedPoForAi);
      setAiPrediction(pred);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAi(false);
    }
  };

  const chartTooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: '8px',
    color: isDark ? '#F8FAFC' : '#0F172A',
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
  };

  const gridStroke = isDark ? '#334155' : '#F1F5F9';
  const axisStroke = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-[#B87A18] dark:text-[#E8A33D] border border-amber-200 dark:border-amber-800">
              Executive Cockpit
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">• Chattogram Factory #1</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight mt-1 text-slate-800 dark:text-slate-100">
            ThreadFlow Factory Analytics & Operations
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time monitoring across 6 sewing lines, 4 overseas buyers, and 540 active floor operators.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportOrdersExcel(orders)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Export Orders (Excel)</span>
          </button>
          <button
            onClick={onOpenAiAssistant}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#E8A33D] hover:bg-[#d8922c] text-white text-xs font-bold shadow-sm transition-all"
          >
            <Sparkles className="w-4 h-4 text-white" />
            <span>Ask AI Director</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Active PO Value */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">Active Orders Value</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-800">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold mt-2 text-slate-900 dark:text-slate-100 font-mono">
            ${(totalFobValueUSD || 0).toLocaleString(undefined, { minimumFractionDigits: 0 })}
          </p>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-2 flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" />
            {totalActiveOrders} Active POs across 4 buyers
          </p>
        </div>

        {/* Card 2: Average Line Efficiency */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">Line Efficiency</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-[#E8A33D] flex items-center justify-center border border-amber-100 dark:border-amber-800">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold mt-2 text-[#E8A33D] font-mono">
            {avgLineEfficiency}%
          </p>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full mt-3 overflow-hidden">
            <div className="bg-[#E8A33D] h-1 rounded-full transition-all duration-500" style={{ width: `${avgLineEfficiency}%` }} />
          </div>
        </div>

        {/* Card 3: Quality AQL Pass Rate */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">Fabric Utilization</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-800">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold mt-2 text-slate-900 dark:text-slate-100 font-mono">{avgFabricUtilization}%</p>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-500 h-1 rounded-full transition-all duration-500" style={{ width: `${avgFabricUtilization}%` }} />
          </div>
        </div>

        {/* Card 4: On-Time Shipment Rate */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">On-Time Ship %</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center border border-purple-100 dark:border-purple-800">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold mt-2 text-slate-900 dark:text-slate-100 font-mono">{onTimeShipmentRate}%</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-2">Target: 98.0% | Low Rework Rate</p>
        </div>
      </div>

      {/* AI Delay-Risk Predictor Interactive Section */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 rounded-xl shadow-sm relative overflow-hidden bg-gradient-to-r from-amber-50/40 dark:from-amber-950/20 via-white dark:via-slate-900 to-white dark:to-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-[#B87A18] dark:text-[#E8A33D] border border-amber-200 dark:border-amber-800">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-2">
                <span>AI Delay-Risk Predictor & Bottleneck Analyzer</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-[#B87A18] dark:text-[#E8A33D] font-bold">
                  Gemini Powered
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Calculates ex-factory delay risk by analyzing SMV efficiency, yarn spinning, and fabric readiness.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <select
              value={selectedPoForAi}
              onChange={(e) => setSelectedPoForAi(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-[#E8A33D]"
            >
              {safeOrders.map((o) => (
                <option key={o.id} value={o.poNumber}>
                  {o.poNumber} — {o.buyerName} ({o.totalQuantity} pcs)
                </option>
              ))}
            </select>

            <button
              onClick={handleRunAiPrediction}
              disabled={loadingAi}
              className="px-4 py-2 rounded-lg bg-[#E8A33D] hover:bg-[#d8922c] text-white font-bold text-xs shadow-sm transition-all flex items-center space-x-1.5 shrink-0"
            >
              {loadingAi ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Predict Risk</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* AI Output Card */}
        {aiPrediction ? (
          <div className="mt-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 font-mono">PO: {aiPrediction.poNumber}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">• Style: {aiPrediction.styleNumber}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">Confidence: {Math.round(aiPrediction.confidenceScore * 100)}%</span>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase border ${
                    aiPrediction.riskLevel === 'Low'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : aiPrediction.riskLevel === 'Medium'
                      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {aiPrediction.riskLevel} Risk ({aiPrediction.delayDays} Days Delay)
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">{aiPrediction.aiSummary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-1 flex items-center space-x-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Identified Bottlenecks</span>
                </div>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pl-4">
                  {(aiPrediction.primaryBottlenecks || []).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-1 flex items-center space-x-1">
                  <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Recommended Mitigation Actions</span>
                </div>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pl-4">
                  {(aiPrediction.recommendedActions || []).map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 p-3 rounded-lg bg-white/60 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-400 dark:text-slate-500 text-center italic">
            Select a PO above and click "Predict Risk" to run Gemini AI bottleneck analysis.
          </div>
        )}
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Line Efficiency (Planned Target vs Actual) */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Sewing Line Efficiency (%) — Actual vs 80% Target</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Daily SMV output performance across Lines A1 to C1</p>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              6 Active Lines
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lineEfficiencyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="line" stroke={axisStroke} fontSize={11} />
                <YAxis stroke={axisStroke} fontSize={11} domain={[0, 100]} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: isDark ? '#94A3B8' : '#64748B' }} />
                <Bar dataKey="Actual" fill="#E8A33D" radius={[4, 4, 0, 0]} name="Actual Efficiency (%)" />
                <Bar dataKey="Target" fill={isDark ? '#334155' : '#E2E8F0'} radius={[4, 4, 0, 0]} name="Target (80%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Buyer Order Value Distribution */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Buyer Revenue Share ($ USD)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Order value breakdown by overseas buyer profile</p>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 border border-blue-100 dark:border-blue-800">
              4 Buyers
            </span>
          </div>

          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={buyerProfitabilityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {buyerProfitabilityData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => `$${val.toLocaleString()}`}
                  contentStyle={chartTooltipStyle}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Daily Sewing Output Trend */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Factory Daily Garment Output Trend (Pcs)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Combined daily sewing output across all lines over the last 7 days</p>
            </div>
            <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-100 dark:border-emerald-800">
              6,020 pcs / day avg
            </span>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="date" stroke={axisStroke} fontSize={11} />
                <YAxis stroke={axisStroke} fontSize={11} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: isDark ? '#94A3B8' : '#64748B' }} />
                <Line type="monotone" dataKey="Output" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} name="Actual Output (pcs)" />
                <Line type="monotone" dataKey="Target" stroke={isDark ? '#64748B' : '#94A3B8'} strokeDasharray="5 5" strokeWidth={2} name="Daily Target (6000 pcs)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Active Purchase Orders Delay Risk Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/40">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Active Order Pipeline</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Order lifecycle tracking with ex-factory variance and completion rate</p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono font-medium">{orders.length} Active Orders</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase text-slate-400 font-bold">
              <tr>
                <th className="px-6 py-3">PO Number</th>
                <th className="px-6 py-3">Buyer</th>
                <th className="px-6 py-3">Style / Colorway</th>
                <th className="px-6 py-3">Quantity</th>
                <th className="px-6 py-3">FOB Value</th>
                <th className="px-6 py-3">Progress</th>
                <th className="px-6 py-3">Ship Date</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Delay Risk</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-slate-100 dark:divide-slate-800">
              {safeOrders.map((po) => {
                const progressPct = po.totalQuantity > 0 ? Math.round((po.completedQuantity / po.totalQuantity) * 100) : 0;

                return (
                  <tr key={po.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-800 dark:text-slate-200">{po.poNumber}</td>
                    <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">{po.buyerName}</td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{po.styleName}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{po.styleNumber} • {po.colorway}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-700 dark:text-slate-300">{(po.totalQuantity || 0).toLocaleString()} Pcs</td>
                    <td className="px-6 py-4 font-mono font-semibold text-slate-900 dark:text-slate-100">
                      ${(po.totalAmountUSD || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 w-32">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-[#E8A33D] h-full rounded-full" style={{ width: `${progressPct}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">{progressPct}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-700 dark:text-slate-300">{po.shipDate}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
                          po.status === 'In Production'
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-800'
                            : po.status === 'QC'
                            ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-800'
                            : po.status === 'Shipped'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {po.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
                          po.delayRisk === 'Low'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800'
                            : po.delayRisk === 'Medium'
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-800'
                            : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-800'
                        }`}
                      >
                        {po.delayRisk}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => onNavigateToOrder(po.poNumber)}
                        className="text-xs text-[#0F1B3C] dark:text-[#E8A33D] hover:underline font-bold underline-offset-4"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
