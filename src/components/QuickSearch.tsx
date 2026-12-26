// Quick search (Ctrl+K): type a few letters and jump to a page or an order.
import { KeyboardEvent, useState } from 'react';
import { Search } from 'lucide-react';
import type { Order } from '../types';
import { useLoad } from '../useLoad';
import { links, Page } from '../lib/router';
import { ErrorText, inputClass, Modal, StageBadge } from './ui';

interface Props {
  pages: { page: Page; label: string }[];
  onClose: () => void;
}

export default function QuickSearch({ pages, onClose }: Props) {
  const { data: orders, error } = useLoad<Order[]>('/orders');
  const [text, setText] = useState('');
  const [active, setActive] = useState(0);

  const words = text.trim().toLowerCase();
  const has = (...values: string[]) => values.some((v) => v.toLowerCase().includes(words));
  const results = [
    ...pages.filter((p) => has(p.label)).map((p) => ({ key: p.page, link: links.page(p.page), title: p.label, detail: 'Page', order: undefined })),
    ...(orders ?? [])
      .filter((o) => has(o.poNumber, o.buyerName, o.styleName, o.styleNumber))
      .map((o) => ({ key: o.id, link: links.order(o.id), title: o.poNumber, detail: `${o.buyerName}, ${o.styleName}`, order: o })),
  ].slice(0, 9);

  function open(link: string) {
    window.location.hash = link;
    onClose();
  }

  function onKeyDown(e: KeyboardEvent) {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') setActive((active + 1) % results.length);
    else if (e.key === 'ArrowUp') setActive((active - 1 + results.length) % results.length);
    else if (e.key === 'Enter') open(results[active].link);
    else return;
    e.preventDefault();
  }

  return (
    <Modal title="Quick search" onClose={onClose}>
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          className={`${inputClass} h-12 pl-10 text-base`}
          role="combobox"
          aria-label="Search pages and orders"
          aria-expanded={results.length > 0}
          aria-controls="quick-results"
          aria-activedescendant={results[active] ? `quick-${active}` : undefined}
          placeholder="PO number, buyer, style or page"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <ErrorText message={error} />
      <ul id="quick-results" role="listbox" aria-label="Results" className="mt-3">
        {results.map((r, i) => (
          <li
            key={r.key}
            id={`quick-${i}`}
            role="option"
            aria-selected={i === active}
            onMouseMove={() => setActive(i)}
            onClick={() => open(r.link)}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 ${i === active ? 'bg-brand-soft' : ''}`}
          >
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{r.title}</span>
              <span className="block truncate text-xs text-muted">{r.detail}</span>
            </span>
            {r.order && <StageBadge stage={r.order.stage} late={r.order.late} atRisk={r.order.atRisk} />}
          </li>
        ))}
      </ul>
      {results.length === 0 && <p className="py-6 text-center text-sm text-muted">Nothing matches “{text.trim()}”.</p>}
      <p className="mt-3 hidden text-xs text-muted sm:block">Use the arrow keys to move, Enter to open and Esc to close.</p>
    </Modal>
  );
}
