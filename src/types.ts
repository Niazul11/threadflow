export type UserRole =
  | 'super_admin'
  | 'merchandiser'
  | 'production_planner'
  | 'line_supervisor'
  | 'qc_inspector'
  | 'store_officer'
  | 'hr_payroll_officer'
  | 'finance_officer'
  | 'buyer_user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  buyerId?: string; // Set if role === 'buyer_user'
  department?: string;
}

export interface Buyer {
  id: string;
  code: string;
  name: string;
  country: string;
  flag: string;
  contactPerson: string;
  email: string;
  phone: string;
  incoterm: 'FOB' | 'CM' | 'CIF' | 'CFR';
  paymentTerms: 'L/C 60 Days' | 'L/C at Sight' | 'T/T 30 Days' | 'Net 45 Days';
  certifications: string[]; // e.g. ['BSCI', 'WRAP', 'OEKO-TEX 100', 'Sedex']
  creditLimitUSD: number;
  activeOrdersCount: number;
  rating: number; // 1-5
}

export interface SizeBreakdown {
  XS: number;
  S: number;
  M: number;
  L: number;
  XL: number;
  XXL: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'In Production'
  | 'QC'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface Order {
  id: string;
  poNumber: string;
  buyerId: string;
  buyerName: string;
  styleId: string;
  styleNumber: string;
  styleName: string;
  colorway: string;
  totalQuantity: number;
  sizeBreakdown: SizeBreakdown;
  unitPriceUSD: number;
  totalAmountUSD: number;
  totalAmount?: number;
  currency?: string;
  pricingModel: 'FOB' | 'CM';
  orderDate: string;
  shipDate: string;
  destinationPort: string;
  shippingMode: 'Sea' | 'Air';
  status: OrderStatus;
  allocatedLineId?: string;
  techPackUrl?: string;
  completedQuantity: number;
  passedQcQuantity: number;
  shippedQuantity: number;
  delayRisk: 'Low' | 'Medium' | 'High' | 'Critical';
  delayDaysEstimate: number;
}

export interface BOMItem {
  id: string;
  itemType: 'Fabric' | 'Trims' | 'Accessories';
  name: string;
  description: string;
  itemDescription?: string;
  specification?: string;
  category?: string;
  supplier: string;
  supplierName?: string;
  composition?: string;
  unit: 'kg' | 'yards' | 'pcs' | 'gross' | 'meters' | 'set';
  unitOfMeasure?: string;
  consumptionPerGarment: number;
  wastagePercentage: number;
  unitCostUSD: number;
  totalCostPerGarmentUSD?: number;
  requiredQuantity: number;
  inStockQuantity: number;
  status: 'In Stock' | 'Partial' | 'Ordered' | 'Shortage';
}

export interface CostSheet {
  id: string;
  styleId: string;
  fabricCostPerGarmentUSD: number;
  trimsCostPerGarmentUSD: number;
  cmCostPerGarmentUSD: number; // Cost of Making
  overheadPercentage: number; // e.g. 8%
  marginPercentage: number; // e.g. 12%
  calculatedFOBUSD: number;
  approvedByFinance: boolean;
  approvedByMerchandiser: boolean;
  notes: string;
}

export interface Style {
  id: string;
  styleNumber: string; // e.g. STY-2026-0142
  name: string; // e.g. Premium Heavyweight Hoodie
  category: 'Knitwear' | 'Woven' | 'Activewear' | 'Kids';
  garmentCategory?: string;
  targetFobPriceUSD?: number;
  buyerId: string;
  buyerName: string;
  smv: number; // Standard Minute Value (e.g. 14.5 mins)
  season: string; // e.g. SS2026, AW2026
  gender: 'Men' | 'Women' | 'Unisex' | 'Kids';
  fabricGSM: number;
  fabricComposition: string; // e.g. 100% Cotton Single Jersey
  bomItems: BOMItem[];
  costSheet: CostSheet;
  measurementSpecs?: any[];
  imageUrl: string;
  techPackVersion: string;
}

export type SampleType =
  | 'Proto Sample'
  | 'Fit Sample'
  | 'PP Sample'
  | 'Size-Set Sample'
  | 'Shipment Sample';

export type SampleStatus = 'Pending' | 'Approved' | 'Rejected' | 'Revision Requested';

export interface SampleComment {
  id: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
  text: string;
}

export interface Sample {
  id: string;
  styleId: string;
  styleNumber: string;
  poNumber?: string;
  buyerId: string;
  buyerName: string;
  sampleType: SampleType;
  submissionDate: string;
  approvalDate?: string;
  status: SampleStatus;
  version: number;
  courierName?: string;
  courierAwbNumber?: string;
  courierTrackingNo: string;
  comments: SampleComment[];
}

export interface TACalendarEvent {
  id: string;
  orderId: string;
  poNumber: string;
  milestoneName: string;
  plannedDate: string;
  actualDate?: string;
  status: 'Completed' | 'In Progress' | 'Delayed' | 'Pending';
  responsibleDepartment: string;
}

export interface ProductionLine {
  id: string;
  lineCode: string; // Line A1
  name: string;
  category: 'Knit' | 'Woven' | 'Specialty';
  garmentType?: string;
  numberOfOperators: number;
  numberOfHelpers: number;
  dailyTargetPcs: number;
  currentStyleId?: string;
  currentStyleNumber?: string;
  currentPoNumber?: string;
  lineEfficiencyPercentage: number;
  supervisorName: string;
}

export interface CuttingReport {
  id: string;
  date: string;
  orderId: string;
  poNumber: string;
  styleNumber: string;
  layNumber?: number;
  fabricRollCode?: string;
  fabricBatchNo: string;
  fabricIssuedYards: number;
  plannedPcs?: number;
  panelsCutPcs: number;
  actualCutPcs?: number;
  wastagePercentage: number;
  cutToShipRatio: number;
  operatorId: string;
  tableOperatorName?: string;
}

export interface SewingDailyEntry {
  id: string;
  date: string;
  lineId: string;
  lineCode: string;
  poNumber: string;
  styleNumber: string;
  targetPcs: number;
  actualPcs: number;
  workingHours: number;
  efficiencyPercentage: number;
  wipBalancePcs: number;
  rejectCount: number;
  supervisorName: string;
}

export interface FinishingTally {
  id: string;
  date: string;
  poNumber: string;
  ironedPcs: number;
  foldedPcs: number;
  polybaggedPcs: number;
  cartonsPacked: number;
  totalPackedPcs: number;
}

export type InspectionType = 'Inline QC' | 'Final AQL Inspection';
export type AQLResult = 'Pass' | 'Fail' | 'Pending';

export interface DefectItem {
  id: string;
  code: string; // e.g. DEF-01
  name: string; // Broken Stitch
  category: 'Major' | 'Minor' | 'Critical';
  count: number;
  locationOnGarment: string;
}

export interface QCInspection {
  id: string;
  date: string;
  poNumber: string;
  styleNumber: string;
  inspectionType: InspectionType;
  aqlStandard: 'AQL 2.5 Major / 4.0 Minor';
  totalBatchQuantity: number;
  sampleSizeInspected: number;
  majorDefectsFound: number;
  minorDefectsFound: number;
  majorDefects?: number;
  minorDefects?: number;
  maxMajorAllowed: number;
  maxMinorAllowed: number;
  result: AQLResult;
  defects: DefectItem[];
  inspectorName: string;
  rootCauseNotes?: string;
  correctiveAction?: string;
}

export interface FabricStockItem {
  id: string;
  fabricCode: string;
  fabricType?: string;
  quantityYards?: number;
  warehouseLocation?: string;
  name: string;
  composition: string;
  gsm: number;
  color: string;
  rackLocation: string;
  receivedYards: number;
  issuedYards: number;
  currentStockYards: number;
  reorderLevelYards: number;
  unitCostUSD: number;
  grnNumber: string;
  supplierName: string;
}

export interface TrimStockItem {
  id: string;
  trimCode: string;
  name: string;
  type: string;
  unit: string;
  currentStock: number;
  allocatedStock: number;
  reorderLevel: number;
  supplierName: string;
  unitPriceUSD: number;
}

export interface Shipment {
  id: string;
  shipmentCode: string;
  orderId: string;
  poNumber: string;
  buyerName: string;
  destinationPort: string;
  shippingMode: 'Sea' | 'Air';
  vesselOrAwbNumber: string;
  containerNumber?: string;
  forwarderAgent: string;
  shippedQuantityPcs: number;
  invoiceNumber: string;
  invoiceValueUSD: number;
  etd: string;
  eta: string;
  status: 'Booking Confirmed' | 'In Transit' | 'Arrived' | 'Customs Cleared';
}

export interface Employee {
  id: string;
  empCode: string;
  name: string;
  designation: string;
  department: 'Sewing' | 'Cutting' | 'Finishing' | 'QC' | 'Merchandising' | 'Maintenance';
  assignedLineCode?: string;
  employmentType: 'Monthly Salary' | 'Piece Rate';
  baseDailyWageBDT: number;
  baseMonthlySalaryBDT: number;
  overtimeHourlyRateBDT: number;
  status: 'Active' | 'On Leave' | 'Terminated';
  joinDate: string;
  phone: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  empCode: string;
  employeeName: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: 'Present' | 'Late' | 'Absent' | 'On Leave';
  overtimeHours: number;
  pcsProduced?: number; // for piece rate
}

export interface PayrollEntry {
  id: string;
  monthYear: string; // e.g. 2026-07
  employeeId: string;
  empCode: string;
  employeeName: string;
  department: string;
  presentDays: number;
  overtimeHours: number;
  baseEarningsBDT: number;
  overtimeEarningsBDT: number;
  attendanceBonusBDT: number;
  deductionsBDT: number;
  netPayableBDT: number;
  netPayableUSD: number;
  paymentStatus: 'Paid' | 'Pending';
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userName: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
}

export interface DelayRiskPrediction {
  poNumber: string;
  styleNumber: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  delayDays: number;
  confidenceScore: number;
  primaryBottlenecks: string[];
  recommendedActions: string[];
  aiSummary: string;
}
