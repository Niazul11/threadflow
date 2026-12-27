import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, demoData } from '../server/demo.js';
import { forecastOf } from '../server/forecast.js';
import { isLate, stageOf } from '../server/orders.js';

const sum = (list: Record<string, unknown>[], key: string) => list.reduce((total, row) => total + Number(row[key]), 0);

test('the demo factory makes sense on every day of the week and across a new year', () => {
  for (let i = 0; i < 40; i++) {
    const today = addDays('2026-12-10', i);
    const { Order: orders, SewingEntry: sewing, QcInspection: quality, Activity: activity } = demoData(today);
    const states = new Set<string>();

    for (const o of orders) {
      const mine = sewing.filter((s) => s.poNumber === o.poNumber);
      const checks = quality.filter((c) => c.poNumber === o.poNumber && c.result === 'Pass');
      assert.equal(sum(mine, 'totalDailyPcs'), o.completedQuantity, `${today} ${o.poNumber} sewn`);
      assert.equal(sum(checks, 'sampleSize') - sum(checks, 'totalDefects'), o.passedQcQuantity, `${today} ${o.poNumber} passed`);
      assert.ok(o.shippedQuantity <= o.passedQcQuantity && o.passedQcQuantity <= o.completedQuantity && o.completedQuantity <= o.totalQuantity, `${today} ${o.poNumber}`);
      const history = activity.filter((a) => a.poNumber === o.poNumber);
      const shipments = history.filter((a) => a.kind === 'shipped');
      let shipped = 0;
      for (const s of shipments) {
        shipped += Number(String(s.text).replace(/\D/g, ''));
        const before = checks.filter((c) => `${c.date}T18` < String(s.at));
        assert.ok(shipped <= sum(before, 'sampleSize') - sum(before, 'totalDefects'), `${today} ${o.poNumber} shipped before it was checked`);
      }
      assert.equal(shipped, o.shippedQuantity, `${today} ${o.poNumber} shipped`);
      const forecast = forecastOf(o, { pieces: o.completedQuantity, days: mine.length }, today);
      states.add(isLate(o, today) ? 'late' : forecast?.atRisk ? 'at risk' : stageOf(o));
    }
    assert.deepEqual([...states].sort(), ['In production', 'Partly shipped', 'Pending', 'Shipped', 'at risk', 'late'], today);

    assert.ok(sewing.every((s) => String(s.date) < today && new Date(`${s.date}T00:00:00Z`).getUTCDay() !== 5), 'no work on Fridays or in the future');
    assert.equal(new Set(sewing.map((s) => `${s.date} ${s.lineCode}`)).size, sewing.length, 'a line sews one order a day');
    assert.equal(new Set([...sewing, ...quality, ...activity].map((row) => row.id)).size, sewing.length + quality.length + activity.length);
  }
});
