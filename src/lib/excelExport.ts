import * as XLSX from 'xlsx';
import { SewingDailyEntry, FabricStockItem, PayrollEntry, Order } from '../types';

export const exportSewingReportExcel = (sewingEntries: SewingDailyEntry[]) => {
  const data = sewingEntries.map((e) => ({
    Date: e.date,
    'Line Code': e.lineCode,
    'PO Number': e.poNumber,
    'Style Number': e.styleNumber,
    'Target (pcs)': e.targetPcs,
    'Actual Output (pcs)': e.actualPcs,
    'Working Hours': e.workingHours,
    'Efficiency (%)': `${e.efficiencyPercentage}%`,
    'WIP Balance (pcs)': e.wipBalancePcs,
    Rejects: e.rejectCount,
    Supervisor: e.supervisorName,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Daily Sewing Output');
  XLSX.writeFile(workbook, `ThreadFlow_Daily_Sewing_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportStockLedgerExcel = (fabricStock: FabricStockItem[]) => {
  const data = fabricStock.map((f) => ({
    'Fabric Code': f.fabricCode,
    Description: f.name,
    Composition: f.composition,
    'GSM (g/m²)': f.gsm,
    Color: f.color,
    'Rack Location': f.rackLocation,
    'Received (Yds)': f.receivedYards,
    'Issued (Yds)': f.issuedYards,
    'Current Stock (Yds)': f.currentStockYards,
    'Reorder Threshold (Yds)': f.reorderLevelYards,
    'Unit Cost ($)': f.unitCostUSD,
    'GRN Number': f.grnNumber,
    Supplier: f.supplierName,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Fabric Stock Ledger');
  XLSX.writeFile(workbook, `ThreadFlow_Fabric_Stock_Ledger_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportPayrollExcel = (payroll: PayrollEntry[]) => {
  const data = payroll.map((p) => ({
    'Month-Year': p.monthYear,
    'Emp Code': p.empCode,
    Name: p.employeeName,
    Department: p.department,
    'Present Days': p.presentDays,
    'OT Hours': p.overtimeHours,
    'Base Salary (BDT)': p.baseEarningsBDT,
    'OT Pay (BDT)': p.overtimeEarningsBDT,
    'Bonus (BDT)': p.attendanceBonusBDT,
    'Deductions (BDT)': p.deductionsBDT,
    'Net Pay (BDT)': p.netPayableBDT,
    'Net Pay ($ USD)': p.netPayableUSD,
    Status: p.paymentStatus,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Monthly Payroll');
  XLSX.writeFile(workbook, `ThreadFlow_Payroll_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportOrdersExcel = (orders: Order[]) => {
  const data = orders.map((o) => ({
    'PO Number': o.poNumber,
    Buyer: o.buyerName,
    Style: `${o.styleName} (${o.styleNumber})`,
    Colorway: o.colorway,
    'Total Qty (pcs)': o.totalQuantity,
    'Unit Price ($)': o.unitPriceUSD,
    'Total Amount ($)': o.totalAmountUSD,
    Pricing: o.pricingModel,
    'Order Date': o.orderDate,
    'Ship Date': o.shipDate,
    Destination: o.destinationPort,
    Mode: o.shippingMode,
    Status: o.status,
    'Delay Risk': o.delayRisk,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Master Purchase Orders');
  XLSX.writeFile(workbook, `ThreadFlow_Master_Orders_${new Date().toISOString().split('T')[0]}.xlsx`);
};
