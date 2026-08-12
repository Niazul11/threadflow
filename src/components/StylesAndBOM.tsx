import React, { useState } from 'react';
import { Scissors, FileText, Plus, Calculator, CheckCircle2, ChevronRight, DollarSign } from 'lucide-react';
import { Style, BOMItem } from '../types';
import { createStyle } from '../lib/api';

interface StylesAndBOMProps {
  styles?: Style[];
  buyers?: any[];
  currentUser?: any;
  onRefreshStyles?: () => void;
  onAddStyle?: (style: Style) => void;
  userRole?: string;
}

export const StylesAndBOM: React.FC<StylesAndBOMProps> = ({
  styles = [],
  buyers = [],
  currentUser,
  onRefreshStyles = () => {},
  onAddStyle,
  userRole = currentUser?.role || 'super_admin',
}) => {
  const [selectedStyle, setSelectedStyle] = useState<Style>(styles[0] || null);
  const [showTechPackModal, setShowTechPackModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // New Style Form State
  const [styleName, setStyleName] = useState('');
  const [garmentCategory, setGarmentCategory] = useState<'Knit' | 'Woven'>('Knit');
  const [smv, setSmv] = useState(14.5);
  const [fabricComposition, setFabricComposition] = useState('100% Organic Ring-Spun Cotton Jersey 180 GSM');
  const [targetFobPriceUSD, setTargetFobPriceUSD] = useState(11.5);

  const canEdit = ['super_admin', 'merchandiser', 'production_planner', 'finance_officer'].includes(userRole);

  // Compute Cost Sheet FOB Total dynamically for selected style
  const computeCostingSheet = (style: Style) => {
    const items = style?.bomItems || [];
    const fabricCost = items
      .filter((b) => b.itemType === 'Fabric')
      .reduce((sum, b) => sum + b.unitCostUSD * b.consumptionPerGarment * (1 + b.wastagePercentage / 100), 0);

    const trimsCost = items
      .filter((b) => b.itemType === 'Trims' || b.itemType === 'Accessories')
      .reduce((sum, b) => sum + b.unitCostUSD * b.consumptionPerGarment * (1 + b.wastagePercentage / 100), 0);

    const totalRawMaterialCost = fabricCost + trimsCost;

    // Standard CM (Cost of Making) based on SMV
    const cmCost = style.smv * 0.28; // $0.28 per SMV minute floor overhead
    const overheadCost = (totalRawMaterialCost + cmCost) * 0.08; // 8% factory overhead
    const totalProductionCost = totalRawMaterialCost + cmCost + overheadCost;
    const profitMarginUSD = totalProductionCost * 0.12; // 12% factory profit margin
    const computedFobPriceUSD = totalProductionCost + profitMarginUSD;

    return {
      fabricCost,
      trimsCost,
      packagingCost: 0,
      totalRawMaterialCost,
      cmCost,
      overheadCost,
      totalProductionCost,
      profitMarginUSD,
      computedFobPriceUSD,
    };
  };

  const handleCreateStyle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newBOM: BOMItem[] = [
        {
          id: `BOM-${Date.now()}-1`,
          itemType: 'Fabric',
          name: '180 GSM Combed Jersey',
          description: fabricComposition,
          supplier: 'Ha-Meem Textile Mills Ltd.',
          unit: 'yards',
          consumptionPerGarment: 0.85,
          wastagePercentage: 8.0,
          unitCostUSD: 4.5,
          requiredQuantity: 1000,
          inStockQuantity: 1000,
          status: 'In Stock',
        },
        {
          id: `BOM-${Date.now()}-2`,
          itemType: 'Trims',
          name: '100% Cotton Rib 1x1',
          description: '220 GSM Color Matched',
          supplier: 'Coats Bangladesh Ltd.',
          unit: 'pcs',
          consumptionPerGarment: 1.0,
          wastagePercentage: 3.0,
          unitCostUSD: 0.65,
          requiredQuantity: 1000,
          inStockQuantity: 1000,
          status: 'In Stock',
        },
      ];

      await createStyle({
        name: styleName || 'Classic Crewneck T-Shirt',
        category: (garmentCategory as any) || 'Knitwear',
        season: 'AW2026',
        smv: Number(smv),
        fabricComposition,
        bomItems: newBOM,
      });

      setShowAddModal(false);
      onRefreshStyles();
    } catch (err) {
      console.error(err);
    }
  };

  const costing = selectedStyle ? computeCostingSheet(selectedStyle) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Scissors className="w-5 h-5 text-amber-400" />
            <span>Styles, Tech Packs & Bill of Materials (BOM)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Garment style specifications, SMV work study, fabric composition, and FOB costing sheets.
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Style & Tech Pack</span>
          </button>
        )}
      </div>

      {/* Style Grid & Detailed View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Style List Column */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            Style Catalog ({styles.length})
          </div>

          {(styles || []).map((style) => {
            const isSelected = selectedStyle?.id === style.id;

            return (
              <div
                key={style.id}
                onClick={() => setSelectedStyle(style)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                  isSelected
                    ? 'bg-slate-900 border-amber-500/80 shadow-lg ring-1 ring-amber-500/30'
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-400">{style.styleNumber}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {style.garmentCategory}
                  </span>
                </div>

                <div className="font-bold text-sm text-white">{style.name}</div>
                <div className="text-xs text-slate-400 truncate">{style.fabricComposition}</div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                  <span className="text-slate-400">SMV: <span className="text-amber-300 font-bold font-mono">{style.smv} min</span></span>
                  <span className="text-slate-400">FOB Target: <span className="text-emerald-400 font-bold font-mono">${(style.targetFobPriceUSD || 0).toFixed(2)}</span></span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Style Detail View & BOM Costing Breakdown */}
        {selectedStyle && (
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-lg font-bold text-white">{selectedStyle.name}</span>
                    <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                      {selectedStyle.styleNumber}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Season: {selectedStyle.season} • Category: {selectedStyle.garmentCategory}
                  </p>
                </div>

                <button
                  onClick={() => setShowTechPackModal(true)}
                  className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 shrink-0"
                >
                  <FileText className="w-4 h-4 text-amber-400" />
                  <span>Inspect Tech Pack & Specs</span>
                </button>
              </div>

              {/* Dynamic Costing Sheet Calculation Box */}
              {costing && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5">
                      <Calculator className="w-4 h-4" />
                      <span>FOB Costing Sheet Breakdown (Per Garment)</span>
                    </h4>
                    <span className="text-[10px] font-mono text-slate-400">Target: ${(selectedStyle.targetFobPriceUSD || 0).toFixed(2)}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <div className="text-[11px] text-slate-400">Fabric Cost</div>
                      <div className="text-sm font-mono font-bold text-white mt-0.5">${(costing.fabricCost || 0).toFixed(2)}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <div className="text-[11px] text-slate-400">Trims & Accessories</div>
                      <div className="text-sm font-mono font-bold text-white mt-0.5">${(costing.trimsCost || 0).toFixed(2)}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <div className="text-[11px] text-slate-400">CM Cost ({selectedStyle.smv} min)</div>
                      <div className="text-sm font-mono font-bold text-amber-300 mt-0.5">${(costing.cmCost || 0).toFixed(2)}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <div className="text-[11px] text-slate-400">Calculated FOB Price</div>
                      <div className="text-sm font-mono font-bold text-emerald-400 mt-0.5">${(costing.computedFobPriceUSD || 0).toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bill of Materials (BOM) Items Table */}
              <div>
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Bill of Materials (BOM) Itemization ({(selectedStyle.bomItems || []).length} Items)
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                      <tr>
                        <th className="px-3 py-2.5">Cat</th>
                        <th className="px-3 py-2.5">Item & Specs</th>
                        <th className="px-3 py-2.5">Consumption</th>
                        <th className="px-3 py-2.5">Wastage</th>
                        <th className="px-3 py-2.5">Unit Price</th>
                        <th className="px-3 py-2.5">Cost/Garment</th>
                        <th className="px-3 py-2.5">Supplier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {(selectedStyle.bomItems || []).map((bom) => (
                        <tr key={bom.id} className="hover:bg-slate-800/40">
                          <td className="px-3 py-2 font-semibold text-amber-400">{bom.category || bom.itemType}</td>
                          <td className="px-3 py-2">
                            <div className="font-medium text-white">{bom.itemDescription}</div>
                            <div className="text-[10px] text-slate-400">{bom.specification}</div>
                          </td>
                          <td className="px-3 py-2 font-mono">{bom.consumptionPerGarment} {bom.unitOfMeasure}</td>
                          <td className="px-3 py-2 font-mono text-amber-300">+{bom.wastagePercentage}%</td>
                          <td className="px-3 py-2 font-mono">${(bom.unitCostUSD || 0).toFixed(2)}</td>
                          <td className="px-3 py-2 font-mono font-bold text-emerald-400">${(bom.totalCostPerGarmentUSD || 0).toFixed(2)}</td>
                          <td className="px-3 py-2 text-slate-400 text-[11px]">{bom.supplierName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tech Pack Viewer Modal */}
      {showTechPackModal && selectedStyle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl p-6 space-y-4 text-slate-100 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Garment Tech Pack Specification Sheet</h3>
                <p className="text-xs text-slate-400 font-mono">{selectedStyle.styleNumber} • {selectedStyle.name}</p>
              </div>
              <button
                onClick={() => setShowTechPackModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400 font-semibold">Fabrication Specs:</div>
                <div className="font-medium text-white">{selectedStyle.fabricComposition}</div>
                <div className="text-amber-400 font-mono">Standard Sewing SMV: {selectedStyle.smv} Minutes</div>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Graded Measurement Specification Table (in CM)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-center text-xs text-slate-300">
                    <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                      <tr>
                        <th className="px-3 py-2 text-left">Measurement Point</th>
                        <th className="px-3 py-2">Tol</th>
                        <th className="px-3 py-2">XS</th>
                        <th className="px-3 py-2">S</th>
                        <th className="px-3 py-2">M</th>
                        <th className="px-3 py-2">L</th>
                        <th className="px-3 py-2">XL</th>
                        <th className="px-3 py-2">XXL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {(selectedStyle.measurementSpecs || []).map((m, i) => (
                        <tr key={i} className="hover:bg-slate-800/40 font-mono">
                          <td className="px-3 py-2 text-left font-sans font-medium text-white">{m.pointOfMeasurement}</td>
                          <td className="px-3 py-2 text-slate-400">{m.tolerance}</td>
                          <td className="px-3 py-2">{m.XS}</td>
                          <td className="px-3 py-2">{m.S}</td>
                          <td className="px-3 py-2 text-amber-300 font-bold">{m.M}</td>
                          <td className="px-3 py-2">{m.L}</td>
                          <td className="px-3 py-2">{m.XL}</td>
                          <td className="px-3 py-2">{m.XXL}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Style Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 text-slate-100 shadow-2xl">
            <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-3">
              Create New Garment Style Profile
            </h3>

            <form onSubmit={handleCreateStyle} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Style Name</label>
                <input
                  type="text"
                  required
                  value={styleName}
                  onChange={(e) => setStyleName(e.target.value)}
                  placeholder="e.g. Vintage Washed Zip-Up Hoodie"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Garment Category</label>
                  <select
                    value={garmentCategory}
                    onChange={(e) => setGarmentCategory(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Knit">Knit (Tees, Hoodies, Polos)</option>
                    <option value="Woven">Woven (Chinos, Shirts, Jackets)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Sewing SMV (Minutes)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={smv}
                    onChange={(e) => setSmv(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Fabric Composition & GSM</label>
                <input
                  type="text"
                  value={fabricComposition}
                  onChange={(e) => setFabricComposition(e.target.value)}
                  placeholder="e.g. 100% Cotton French Terry 320 GSM"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Target Buyer FOB Price ($)</label>
                <input
                  type="number"
                  step="0.1"
                  value={targetFobPriceUSD}
                  onChange={(e) => setTargetFobPriceUSD(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 font-mono focus:outline-none focus:border-amber-500"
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
                  Save Style & Auto-Gen BOM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
