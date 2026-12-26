import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ordersToCsv } from '../src/lib/csv.js';
import type { Order } from '../src/types.js';

const order = {
  poNumber: 'PO-1', buyerName: 'Shirts, "Best" Ltd', styleNumber: 'S-1', styleName: '=1+1', colorway: 'Blue', orderDate: '2026-12-01',
  shipDate: '2027-01-01', totalQuantity: 100, completedQuantity: 40, passedQcQuantity: 30, shippedQuantity: 0, unitPrice: 2.5,
  currency: 'USD', totalAmount: 250, stage: 'In production', late: false,
} as Order;

test('commas and quotes stay inside their cell and a formula becomes plain text', () => {
  const [header, row] = ordersToCsv([order]).split('\r\n');
  assert.equal(header.split(',').length, 16);
  assert.equal(row, `PO-1,"Shirts, ""Best"" Ltd",S-1,'=1+1,Blue,2026-12-01,2027-01-01,100,40,30,0,2.5,USD,250,In production,No`);
});
