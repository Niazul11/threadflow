import { test } from 'node:test';
import assert from 'node:assert/strict';
import { factoryDate, isLate, OrderRow, stageOf } from '../server/orders.js';

const order = (changes: Partial<OrderRow> = {}) =>
  ({ totalQuantity: 100, completedQuantity: 0, passedQcQuantity: 0, shippedQuantity: 0, shipDate: '2026-12-20', ...changes }) as OrderRow;

test('the stage follows the quantities', () => {
  assert.equal(stageOf(order()), 'Pending');
  assert.equal(stageOf(order({ completedQuantity: 1 })), 'In production');
  assert.equal(stageOf(order({ completedQuantity: 100, passedQcQuantity: 99 })), 'In production');
  assert.equal(stageOf(order({ completedQuantity: 100, passedQcQuantity: 100 })), 'Ready to ship');
  assert.equal(stageOf(order({ completedQuantity: 100, passedQcQuantity: 100, shippedQuantity: 1 })), 'Partly shipped');
  assert.equal(stageOf(order({ completedQuantity: 100, passedQcQuantity: 100, shippedQuantity: 100 })), 'Shipped');
});

test('an order is late only after its ship date and only until it is shipped', () => {
  assert.equal(isLate(order(), '2026-12-20'), false);
  assert.equal(isLate(order(), '2026-12-21'), true);
  assert.equal(isLate(order({ shippedQuantity: 100 }), '2026-12-21'), false);
});

test('the day changes at midnight in Bangladesh, not at midnight UTC', () => {
  assert.equal(factoryDate(new Date('2026-12-20T17:59:00Z')), '2026-12-20');
  assert.equal(factoryDate(new Date('2026-12-20T18:01:00Z')), '2026-12-21');
});
