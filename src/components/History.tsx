import { useState } from 'react';
import { ClipboardCheck, FilePlus2, Shirt, Truck } from 'lucide-react';
import type { Activity } from '../types';
import { formatTime } from '../format';
import { links } from '../lib/router';
import { Card, Empty } from './ui';

const ICON = { created: FilePlus2, sewn: Shirt, checked: ClipboardCheck, shipped: Truck };
const SHORT = 8;

// One line of history. With an orderId it also names the order and links to it.
export function ActivityLine({ entry: a, orderId }: { entry: Activity; orderId?: string }) {
  const Icon = ICON[a.kind];
  return (
    <li className="flex gap-3 py-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sunken text-muted" aria-hidden>
        <Icon size={16} />
      </span>
      <div className="min-w-0 text-sm">
        <p>{a.text}</p>
        <p className="mt-0.5 text-xs text-muted">
          {orderId && (
            <>
              <a href={links.order(orderId)} className="font-medium">
                {a.poNumber}
              </a>
              {', '}
            </>
          )}
          {a.person}, <time dateTime={a.at}>{formatTime(a.at)}</time>
        </p>
      </div>
    </li>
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
          <ol className="-my-3 divide-y divide-line">
            {(all ? entries : entries.slice(0, SHORT)).map((a) => (
              <ActivityLine key={a.id} entry={a} />
            ))}
          </ol>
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
