import { ReactNode, useState } from 'react';
import { dayName } from '../format';
import { Card, Empty, Loading } from './ui';

const SHORT = 10;

// A table of dated entries. The date is written once for each day, and the older rows stay folded.
export function DayRows<T extends { id: string; date: string }>({ title, empty, entries, head, row }: { title: string; empty: string; entries: T[] | null; head: ReactNode; row: (entry: T) => ReactNode }) {
  const [all, setAll] = useState(false);
  const shown = all ? entries : entries?.slice(0, SHORT);
  return (
    <Card title={title}>
      {!entries || !shown ? (
        <Loading />
      ) : entries.length === 0 ? (
        <Empty text={empty} />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Date</th>
                  {head}
                </tr>
              </thead>
              <tbody>
                {shown.map((e, i) => {
                  const first = i === 0 || shown[i - 1].date !== e.date;
                  return (
                    <tr key={e.id} className={first && i > 0 ? 'border-t border-line' : ''}>
                      <td className="font-medium whitespace-nowrap">{first ? dayName(e.date) : <span className="sr-only">{dayName(e.date)}</span>}</td>
                      {row(e)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {entries.length > SHORT && (
            <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="mt-4 text-sm font-semibold text-brand hover:underline">
              {all ? 'Show less' : `Show all ${entries.length}`}
            </button>
          )}
        </>
      )}
    </Card>
  );
}
