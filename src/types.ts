export type Role = 'admin' | 'merchandiser' | 'production' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export type Stage = 'Pending' | 'In production' | 'Ready to ship' | 'Partly shipped' | 'Shipped';

export interface Buyer {
  id: string;
  name: string;
  code: string;
  country: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  orderCount: number;
}

export interface Order {
  id: string;
  poNumber: string;
  buyerId: string;
  buyerName: string;
  styleNumber: string;
  styleName: string;
  colorway: string;
  orderDate: string;
  shipDate: string;
  totalQuantity: number;
  completedQuantity: number;
  passedQcQuantity: number;
  shippedQuantity: number;
  unitPrice: number;
  currency: string;
  totalAmount: number;
  stage: Stage;
  late: boolean;
  atRisk: boolean; // not late yet, but it will be at the present sewing pace
}

export interface OutputEntry {
  id: string;
  date: string;
  lineCode: string;
  poNumber?: string;
  producedPcs: number;
  targetPcs: number;
  supervisor: string;
}

export interface QualityCheck {
  id: string;
  date: string;
  poNumber?: string;
  checkedPcs: number;
  defectivePcs: number;
  result: string;
  inspector: string;
}

export interface Forecast {
  left: number;
  daysLeft: number;
  neededPerDay: number | null;
  perDay: number | null;
  finishDate: string | null;
  atRisk: boolean;
}

export interface Activity {
  id: string;
  at: string;
  kind: 'created' | 'sewn' | 'checked' | 'shipped';
  poNumber: string;
  person: string;
  text: string;
}

export interface OrderDetails extends Order {
  forecast: Forecast | null;
  production: OutputEntry[];
  quality: QualityCheck[];
  history: Activity[];
}

export interface DailyOutput {
  date: string;
  produced: number;
  target: number;
}

export type DashboardOrder = Order & { finishDate: string | null };

export interface Dashboard {
  openOrders: number;
  openValue: number;
  piecesOrdered: number;
  piecesProduced: number;
  piecesPassedQc: number;
  piecesShipped: number;
  lateOrders: DashboardOrder[];
  riskyOrders: DashboardOrder[];
  upcoming: DashboardOrder[];
  stages: { stage: Stage; count: number }[];
  daily: DailyOutput[];
  activity: (Activity & { orderId: string })[];
}

export interface Line {
  lineCode: string;
  name: string;
}
