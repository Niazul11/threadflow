import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forecastOf } from '../server/forecast.js';
import type { OrderRow } from '../server/orders.js';

const order = (changes: Partial<OrderRow> = {}) =>
  ({ totalQuantity: 1000, completedQuantity: 200, passedQcQuantity: 0, shippedQuantity: 0, shipDate: '2026-12-20', ...changes }) as OrderRow;
const today = '2026-12-10';

test('an order that is fast enough is on time', () => {
  // 800 left at 100 a day takes 8 days.
  const f = forecastOf(order(), { pieces: 200, days: 2 }, today)!;
  assert.equal(f.finishDate, '2026-12-18');
  assert.equal(f.neededPerDay, 80);
  assert.equal(f.atRisk, false);
});

test('finishing on the ship date is in time, one day later is a risk', () => {
  assert.equal(forecastOf(order(), { pieces: 80, days: 1 }, today)!.atRisk, false);
  const slow = forecastOf(order(), { pieces: 79, days: 1 }, today)!;
  assert.equal(slow.finishDate, '2026-12-21');
  assert.equal(slow.atRisk, true);
});

test('without output there is no pace, only the pieces needed per day', () => {
  const f = forecastOf(order({ completedQuantity: 0 }), undefined, today)!;
  assert.deepEqual([f.perDay, f.finishDate, f.neededPerDay, f.atRisk], [null, null, 100, false]);
});

test('an order past its ship date is late, not at risk', () => {
  const f = forecastOf(order(), { pieces: 100, days: 1 }, '2026-12-21')!;
  assert.deepEqual([f.daysLeft, f.neededPerDay, f.atRisk], [0, null, false]);
});

test('an order that is fully sewn has no forecast', () => {
  assert.equal(forecastOf(order({ completedQuantity: 1000 }), { pieces: 1000, days: 5 }, today), null);
});
