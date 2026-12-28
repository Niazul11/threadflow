import { useState } from 'react';
import type { Activity } from '../types';
import { dayName, dayOf, timeOf } from '../format';
import { links } from '../lib/router';
import { Card, Empty } from './ui';

const SHORT = 8;

// Says what happened in a few words, and keeps the numbers for the second part.
export function describe(a: Activity) {
  const check = /^Checked ([\d,]+) pieces, ([\d,]+) defective, (passed|failed)$/.exec(a.text);
  if (check) return { title: `Quality check ${check[3]}`, detail: `${check[2]} of ${check[1]} pieces defective`, bad: check[3] === 'failed' };
  const sewn = /^Recorded ([\d,]+) pieces sewn on (.+)$/.exec(a.text);
  if (sewn) return { title: `${sewn[1]} pieces sewn`, detail: sewn[2], bad: false };
  return { title: a.text, detail: '', bad: false };
}

const DOT = { created: 'bg-muted', sewn: 'bg-[var(--tf-progress)]', checked: 'bg-ok', shipped: 'bg-ship' } as const;

// One line for each thing that happened. On the dashboard a line names its order and links to it,
// on the page of an order it names the person instead.
export function ActivityList({ entries, linked = false }: { entries: (Activity & { orderId?: string })[]; linked?: boolean }) {
  return (
    <ol className="-my-2">
      {entries.map((a) => {
        const { title, detail, bad } = describe(a);
        return (
          <li key={a.id} className="relative -mx-2 flex items-baseline gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-sunken/60">
            <span className={`h-2 w-2 shrink-0 -translate-y-px rounded-full ${bad ? 'bg-danger' : DOT[a.kind]}`} aria-hidden />
            <span className={`grid min-w-0 flex-1 gap-x-4 ${linked ? 'sm:grid-cols-[11.5rem_8.5rem_minmax(0,1fr)]' : ''}`}>
              <span className={`font-medium ${bad ? 'text-danger' : ''}`}>{title}</span>
              {linked && a.orderId && (
                <a href={links.order(a.orderId)} data-plain className="after:absolute after:inset-0">
                  {a.poNumber}
                </a>
              )}
              <span className={linked ? 'text-muted' : 'text-xs text-muted'}>{linked ? detail : [detail, a.person].filter(Boolean).join(', ')}</span>
            </span>
            <time dateTime={a.at} className="shrink-0 text-xs text-muted tabular-nums">
              {dayName(dayOf(a.at)).replace(/ \d{4}$/, '')}, {timeOf(a.at)}
            </time>
          </li>
        );
      })}
    </ol>
  );
}

export function History({ entries }: { entries: Activity[] }) {
  const [all, setAll] = useState(false);
  return (
    <Card title="History">
      {entries.length === 0 ? (
        <Empty text="Nothing has been recorded yet." />
      ) : (
        <>
          <ActivityList entries={all ? entries : entries.slice(0, SHORT)} />
          {entries.length > SHORT && (
            <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="mt-5 text-sm font-semibold text-brand hover:underline">
              {all ? 'Show less' : `Show all ${entries.length}`}
            </button>
          )}
        </>
      )}
    </Card>
  );
}
