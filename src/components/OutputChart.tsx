import { useState } from 'react';
import type { DailyOutput } from '../types';
import { formatDate, formatNumber, percent } from '../format';
import { Card } from './ui';

// The smallest round number that leaves room for the highest value, split into even steps.
export function axisFor(highest: number) {
  const size = 10 ** Math.floor(Math.log10(Math.max(1, highest)));
  const step = [0.25, 0.5, 1, 2, 2.5, 5].map((n) => n * size).find((n) => Number.isInteger(n) && n * 4 >= highest) ?? size * 5;
  return Array.from({ length: Math.ceil(highest / step) + 1 }, (_, i) => i * step);
}

const shortDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

// Pieces sewn on each working day, next to what the lines were asked to sew that day.
export function OutputChart({ days }: { days: DailyOutput[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const ticks = axisFor(Math.max(...days.map((d) => Math.max(d.produced, d.target))));
  const top = ticks[ticks.length - 1];
  const height = (value: number) => `${(value / top) * 100}%`;
  const reached = days.filter((d) => d.produced >= d.target * 0.9).length;

  return (
    <Card
      title="Sewn per day"
      action={
        <button type="button" onClick={() => setTable(!table)} aria-pressed={table} className="text-sm font-semibold text-brand hover:underline">
          {table ? 'Show chart' : 'Show table'}
        </button>
      }
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-sm">
        <p className="text-muted">
          {reached} of the last {days.length} working days reached at least 90% of the target.
        </p>
        <ul className="flex gap-5 text-xs text-muted" aria-hidden>
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-brand" /> Sewn
          </li>
          <li className="flex items-center gap-2">
            <span className="w-4 border-t-2 border-ink" /> Target
          </li>
        </ul>
      </div>

      {table ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th>Date</th>
                <th className="text-right">Sewn</th>
                <th className="text-right">Target</th>
                <th className="text-right">Reached</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[...days].reverse().map((d) => (
                <tr key={d.date}>
                  <td>{formatDate(d.date)}</td>
                  <td className="text-right font-semibold">{formatNumber(d.produced)}</td>
                  <td className="text-right">{formatNumber(d.target)}</td>
                  <td className="text-right">{percent(d.produced, d.target)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div role="img" aria-label={`Bar chart of pieces sewn on the last ${days.length} working days. Use the Show table button for the numbers.`} className="flex gap-3">
          <div className="relative h-52 w-11 text-right text-xs text-muted tabular-nums">
            {ticks.map((t) => (
              <span key={t} className="absolute right-0 translate-y-1/2" style={{ bottom: height(t) }}>
                {formatNumber(t)}
              </span>
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative h-52" onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}>
              {ticks.map((t) => (
                <span key={t} className="absolute inset-x-0 border-t border-line" style={{ bottom: height(t) }} />
              ))}
              <div className="absolute inset-0 flex">
                {days.map((d, i) => (
                  <div key={d.date} data-day={d.date} onPointerEnter={() => setActive(i)} className={`relative h-full flex-1 ${active === i ? 'bg-ink/5' : ''}`}>
                    <span className="grow absolute bottom-0 left-1/2 w-3/5 max-w-6 -translate-x-1/2 rounded-t bg-brand" style={{ height: height(d.produced), animationDelay: `${i * 35}ms` }} />
                    <span className="absolute left-1/2 w-4/5 max-w-9 -translate-x-1/2 border-t-2 border-ink" style={{ bottom: height(d.target) }} />
                  </div>
                ))}
              </div>
              {active !== null && (
                <div
                  className="pointer-events-none absolute -top-3 z-10 w-36 -translate-y-1/2 rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-lg"
                  style={{ left: `clamp(0px, calc(${((active + 0.5) / days.length) * 100}% - 4.5rem), calc(100% - 9rem))` }}
                >
                  <p className="font-semibold">{shortDate(days[active].date)}</p>
                  <p className="mt-1 flex justify-between">
                    <span className="text-muted">Sewn</span> {formatNumber(days[active].produced)}
                  </p>
                  <p className="flex justify-between">
                    <span className="text-muted">Target</span> {formatNumber(days[active].target)}
                  </p>
                  <p className="flex justify-between">
                    <span className="text-muted">Reached</span> {percent(days[active].produced, days[active].target)}%
                  </p>
                </div>
              )}
            </div>
            <div className="mt-2 flex h-4 text-xs text-muted">
              {days.map((d, i) => (
                // Every other date is enough, and on a phone every fourth. The newest day always has one.
                <span key={d.date} className={`relative min-w-0 flex-1 ${(days.length - 1 - i) % 4 === 0 ? '' : (days.length - 1 - i) % 2 === 0 ? 'invisible sm:visible' : 'invisible'}`}>
                  <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{shortDate(d.date)}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
