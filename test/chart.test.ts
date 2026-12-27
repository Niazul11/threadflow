import { test } from 'node:test';
import assert from 'node:assert/strict';
import { axisFor } from '../src/components/OutputChart.js';

test('the chart axis has round steps and always reaches the highest bar', () => {
  assert.deepEqual(axisFor(3260), [0, 1000, 2000, 3000, 4000]);
  assert.deepEqual(axisFor(1), [0, 1]);
  for (let highest = 1; highest < 20_000; highest += 7) {
    const ticks = axisFor(highest);
    assert.ok(ticks.at(-1)! >= highest && ticks.length >= 2 && ticks.length <= 5, String(highest));
    assert.ok(ticks.every(Number.isInteger), String(highest));
  }
});
