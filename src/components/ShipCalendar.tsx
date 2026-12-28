import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Order } from '../types';
import { formatDate, percent, today } from '../format';
import { Card } from './ui';

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const two = (n: number) => String(n).padStart(2, '0');

// What colour a day gets: the most urgent order of that day decides.
const tone = (o: Order) => (o.stage === 'Shipped' ? 'bg-line text-ink' : o.late ? 'bg-danger-soft text-danger' : o.atRisk ? 'border border-danger text-danger' : 'bg-brand-soft text-brand');
const status = (o: Order) => (o.stage === 'Shipped' ? 'Shipped' : o.late ? 'Late' : o.atRisk ? 'At risk' : `${percent(o.completedQuantity, o.totalQuantity)}% sewn`);
const urgency = (o: Order) => (o.stage === 'Shipped' ? 0 : o.late ? 3 : o.atRisk ? 2 : 1);

// One month of ship dates. Choosing a day shows only the orders of that day.
export function ShipCalendar({ orders, onOpen }: { orders: Order[]; onOpen: (order: Order) => void }) {
  const now = today();
  const [month, setMonth] = useState({ y: Number(now.slice(0, 4)), m: Number(now.slice(5, 7)) - 1 });
  const [day, setDay] = useState<string | null>(null);

  const key = `${month.y}-${two(month.m + 1)}`;
  const inMonth = orders.filter((o) => o.shipDate.startsWith(key)).sort((a, b) => a.shipDate.localeCompare(b.shipDate));
  const shown = day ? inMonth.filter((o) => o.shipDate === day) : inMonth;
  const blanks = new Date(month.y, month.m, 1).getDay();
  const count = new Date(month.y, month.m + 1, 0).getDate();

  function move(step: number) {
    const d = new Date(month.y, month.m + step, 1);
    setMonth({ y: d.getFullYear(), m: d.getMonth() });
    setDay(null);
  }

  return (
    <Card
      title="Ship calendar"
      action={
        <div className="-my-1 flex items-center gap-1 text-sm">
          <button onClick={() => move(-1)} aria-label="Month before" className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-sunken">
            <ChevronLeft size={17} />
          </button>
          <span className="w-32 text-center font-medium" aria-live="polite">
            {new Date(month.y, month.m, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
          </span>
          <button onClick={() => move(1)} aria-label="Next month" className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-sunken">
            <ChevronRight size={17} />
          </button>
        </div>
      }
    >
      <div className="grid gap-8 lg:grid-cols-2">
          <div className="grid grid-cols-7 gap-y-1 text-center text-sm tabular-nums">
            {WEEK.map((w) => (
              <span key={w} className="pb-2 text-xs text-muted">
                {w}
              </span>
            ))}
            {Array.from({ length: blanks }, (_, i) => (
              <span key={`b${i}`} />
            ))}
            {Array.from({ length: count }, (_, i) => {
              const date = `${key}-${two(i + 1)}`;
              const due = inMonth.filter((o) => o.shipDate === date).sort((a, b) => urgency(b) - urgency(a));
              const circle = `mx-auto flex h-9 w-9 items-center justify-center rounded-[10px] ${date === now ? 'ring-2 ring-ink ring-inset font-semibold' : ''}`;
              if (due.length === 0)
                return (
                  <span key={date} className={circle} aria-current={date === now ? 'date' : undefined}>
                    {i + 1}
                  </span>
                );
              return (
                <button
                  key={date}
                  onClick={() => setDay(day === date ? null : date)}
                  aria-pressed={day === date}
                  aria-label={`${formatDate(date)}, ${due.map((o) => `${o.styleName}, ${status(o)}`).join('; ')}`}
                  className={`${circle} font-semibold ${day === date ? 'bg-ink text-canvas' : `${tone(due[0])} hover:ring-2 hover:ring-current hover:ring-inset`}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <ul className="divide-y divide-line self-start text-sm">
            {shown.length === 0 && <li className="py-3 text-muted">Nothing ships this month.</li>}
            {shown.map((o) => (
              <li key={o.id} className="relative grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-3 py-3">
                <span className="text-muted tabular-nums">{formatDate(o.shipDate).replace(/ \d{4}$/, '')}</span>
                <button onClick={() => onOpen(o)} className="truncate font-medium after:absolute after:inset-0 hover:underline text-left">
                  {o.styleName}
                </button>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone(o)}`}>{status(o)}</span>
              </li>
            ))}
          </ul>
      </div>
    </Card>
  );
}
