// Shared order logic used by several routes.

export type Stage = 'Pending' | 'In production' | 'Ready to ship' | 'Partly shipped' | 'Shipped';

export interface OrderRow {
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
}

// The stage is worked out from the quantities, so it is always correct.
export function stageOf(o: OrderRow): Stage {
  if (o.shippedQuantity >= o.totalQuantity) return 'Shipped';
  if (o.shippedQuantity > 0) return 'Partly shipped';
  if (o.passedQcQuantity >= o.totalQuantity) return 'Ready to ship';
  if (o.completedQuantity > 0) return 'In production';
  return 'Pending';
}

// The date in the factory (Bangladesh), as YYYY-MM-DD. The server clock runs on UTC, which is six hours behind.
export function factoryDate(at = new Date()): string {
  return at.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
}

export function isLate(o: OrderRow, today = factoryDate()): boolean {
  return o.shipDate < today && stageOf(o) !== 'Shipped';
}

export function withStage(o: OrderRow) {
  return { ...o, stage: stageOf(o), late: isLate(o) };
}

export const ORDER_COLUMNS = `"id", "poNumber", "buyerId", "buyerName", "styleNumber", "styleName", "colorway",
  "orderDate", "shipDate", "totalQuantity", "completedQuantity", "passedQcQuantity", "shippedQuantity",
  "unitPrice", "currency", "totalAmount"`;
