import { FormEvent, ReactNode, useState } from 'react';
import { ArrowDown, ArrowUp, CalendarDays, ChevronsUpDown, Download, ExternalLink, List, Plus, Search } from 'lucide-react';
import { api } from '../api';
import { useLoad } from '../useLoad';
import type { Buyer, Order, Stage, User } from '../types';
import { formatDate, formatMoney, formatNumber, percent, today } from '../format';
import { Button, Card, Empty, ErrorText, Field, inputClass, Loading, Modal, PageHeader, Seam, StageBadge } from '../components/ui';
import { ShipCalendar } from '../components/ShipCalendar';
import { downloadCsv, ordersToCsv } from '../lib/csv';
import { links } from '../lib/router';
import { useToast } from '../lib/toast';
import OrderDetails from './OrderDetails';

type SortKey = 'poNumber' | 'styleName' | 'totalQuantity' | 'sewn' | 'shipDate' | 'stage';
type Sort = { key: SortKey; down: boolean };

const sortValue = (o: Order, key: SortKey) =>
  key === 'sewn' ? o.completedQuantity / o.totalQuantity : key === 'stage' ? FILTERS.indexOf(o.stage) : o[key];

function sorted(orders: Order[], { key, down }: Sort) {
  return [...orders].sort((a, b) => {
    const x = sortValue(a, key);
    const y = sortValue(b, key);
    return (x < y ? -1 : x > y ? 1 : 0) * (down ? -1 : 1);
  });
}

function SortHead({ k, sort, onSort, right, children }: { k: SortKey; sort: Sort; onSort: (s: Sort) => void; right?: boolean; children: ReactNode }) {
  const active = sort.key === k;
  const Icon = !active ? ChevronsUpDown : sort.down ? ArrowDown : ArrowUp;
  return (
    <th aria-sort={active ? (sort.down ? 'descending' : 'ascending') : undefined} className={k === 'sewn' ? 'w-48' : right ? 'text-right' : ''}>
      <button onClick={() => onSort({ key: k, down: active && !sort.down })} className={`inline-flex items-center gap-1 hover:text-ink ${active ? 'text-ink' : ''}`}>
        {children} <Icon size={13} aria-hidden />
      </button>
    </th>
  );
}

const FILTERS: (Stage | 'All')[] = ['All', 'Pending', 'In production', 'Ready to ship', 'Partly shipped', 'Shipped'];

export default function Orders({ user }: { user: User }) {
  const { data: orders, error, reload } = useLoad<Order[]>('/orders');
  const toast = useToast();
  const [filter, setFilter] = useState<Stage | 'All'>('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<Sort>({ key: 'shipDate', down: false });
  const [openOrder, setOpenOrder] = useState<Order | null>(null);
  const [creating, setCreating] = useState(false);
  const [calendar, setCalendar] = useState(false);
  const canCreate = user.role === 'admin' || user.role === 'merchandiser';

  const text = search.trim().toLowerCase();
  const shown = sorted(
    (orders ?? []).filter(
      (o) =>
        (filter === 'All' || o.stage === filter) &&
        (!text || [o.poNumber, o.buyerName, o.styleNumber, o.styleName].some((v) => v.toLowerCase().includes(text))),
    ),
    sort,
  );

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Purchase orders from buyers and their progress"
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setCalendar(!calendar)}>
              {calendar ? <List size={16} /> : <CalendarDays size={16} />} {calendar ? 'List' : 'Calendar'}
            </Button>
            {/* Exports the rows on screen, so the filter and search also apply to the file. */}
            <Button variant="secondary" disabled={shown.length === 0} onClick={() => downloadCsv(`orders-${today()}.csv`, ordersToCsv(shown))}>
              <Download size={16} /> Export CSV
            </Button>
            {canCreate && <Button onClick={() => setCreating(true)}><Plus size={16} /> New order</Button>}
          </div>
        }
      />
      <ErrorText message={error} />

      {calendar && orders && <ShipCalendar orders={orders} onOpen={setOpenOrder} />}

      <div className={calendar ? 'hidden' : ''}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 rounded-xl bg-sunken p-1" role="group" aria-label="Filter by stage">
            {FILTERS.map((f) => {
              const count = f === 'All' ? orders?.length : orders?.filter((o) => o.stage === f).length;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  aria-pressed={filter === f}
                  className={`rounded-[9px] px-3 py-1.5 text-sm font-medium ${filter === f ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
                >
                  {f} {count !== undefined && <span className="text-muted tabular-nums">{count}</span>}
                </button>
              );
            })}
          </div>
          <label className="relative w-full sm:w-72">
            <span className="sr-only">Search orders</span>
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden />
            <input className={`${inputClass} pl-9`} type="search" placeholder="Search PO, buyer or style" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
        </div>

        <Card flush>
          {!orders ? (
            <div className="p-5">
              <Loading />
            </div>
          ) : shown.length === 0 ? (
            <Empty text={orders.length === 0 ? 'No orders yet.' : 'No orders match this search.'} />
          ) : (
            <div className="overflow-x-auto px-5 pt-4 pb-1">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <SortHead k="poNumber" sort={sort} onSort={setSort}>PO and buyer</SortHead>
                    <SortHead k="styleName" sort={sort} onSort={setSort}>Style</SortHead>
                    <SortHead k="totalQuantity" sort={sort} onSort={setSort} right>Pieces</SortHead>
                    <SortHead k="sewn" sort={sort} onSort={setSort}>Sewn</SortHead>
                    <SortHead k="shipDate" sort={sort} onSort={setSort}>Ship date</SortHead>
                    <SortHead k="stage" sort={sort} onSort={setSort}>Stage</SortHead>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {shown.map((o) => {
                    const sewn = percent(o.completedQuantity, o.totalQuantity);
                    return (
                      <tr key={o.id} className="relative hover:bg-sunken/60">
                        <td>
                          {/* The link covers the whole row, so any part of the row opens the order. */}
                          <a
                            href={links.order(o.id)}
                            data-plain
                            onClick={(e) => {
                              // A plain click opens the side panel. Ctrl+click still opens the full page in a new tab.
                              if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                              e.preventDefault();
                              setOpenOrder(o);
                            }}
                            className="font-semibold after:absolute after:inset-0"
                          >
                            {o.poNumber}
                          </a>
                          <p className="text-xs text-muted">{o.buyerName}</p>
                        </td>
                        <td>
                          <p>{o.styleName}</p>
                          <p className="text-xs text-muted">{o.styleNumber}</p>
                        </td>
                        <td className="text-right">{formatNumber(o.totalQuantity)}</td>
                        <td>
                          <div className="flex items-center gap-3">
                            <Seam done={o.completedQuantity} total={o.totalQuantity} tone="warn" label={`Sewn for ${o.poNumber}`} />
                            <span className="w-10 text-right text-xs text-muted">{sewn}%</span>
                          </div>
                        </td>
                        <td className={o.late ? 'font-semibold text-danger' : ''}>{formatDate(o.shipDate)}</td>
                        <td>
                          <StageBadge stage={o.stage} late={o.late} atRisk={o.atRisk} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {openOrder && (
        <Modal
          title={openOrder.poNumber}
          placement="wide"
          onClose={() => {
            setOpenOrder(null);
            reload();
          }}
        >
          <a href={links.order(openOrder.id)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
            <ExternalLink size={15} aria-hidden /> Open full page
          </a>
          <OrderDetails id={openOrder.id} user={user} panel />
        </Modal>
      )}

      {creating && (
        <NewOrder
          onClose={() => setCreating(false)}
          onSaved={(po) => {
            setCreating(false);
            toast(`Order ${po} created`);
            reload();
          }}
        />
      )}
    </>
  );
}

function NewOrder({ onClose, onSaved }: { onClose: () => void; onSaved: (poNumber: string) => void }) {
  const { data: buyers } = useLoad<Buyer[]>('/buyers');
  const [form, setForm] = useState({
    poNumber: '',
    buyerId: '',
    styleNumber: '',
    styleName: '',
    colorway: '',
    totalQuantity: '',
    unitPrice: '',
    orderDate: today(),
    shipDate: '',
  });
  const [error, setError] = useState('');
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });
  const value = Number(form.totalQuantity) * Number(form.unitPrice);

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/orders', { method: 'POST', body: form });
      onSaved(form.poNumber);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Modal title="New order" onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="PO number">
          <input className={inputClass} value={form.poNumber} onChange={set('poNumber')} placeholder="PO-2026-9001" required />
        </Field>
        <Field label="Buyer">
          <select className={inputClass} value={form.buyerId} onChange={set('buyerId')} required>
            <option value="">Choose a buyer</option>
            {buyers?.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Style number">
          <input className={inputClass} value={form.styleNumber} onChange={set('styleNumber')} required />
        </Field>
        <Field label="Style name">
          <input className={inputClass} value={form.styleName} onChange={set('styleName')} placeholder="Crew neck T-shirt" required />
        </Field>
        <Field label="Colour">
          <input className={inputClass} value={form.colorway} onChange={set('colorway')} />
        </Field>
        <Field label="Quantity (pieces)">
          <input className={inputClass} type="number" min="1" value={form.totalQuantity} onChange={set('totalQuantity')} required />
        </Field>
        <Field label="Unit price (USD)">
          <input className={inputClass} type="number" min="0.01" step="0.01" value={form.unitPrice} onChange={set('unitPrice')} required />
        </Field>
        <Field label="Order value">
          <p className="flex h-10 items-center font-display text-xl font-semibold">{value > 0 ? formatMoney(value) : '-'}</p>
        </Field>
        <Field label="Order date">
          <input className={inputClass} type="date" value={form.orderDate} onChange={set('orderDate')} required />
        </Field>
        <Field label="Ship date">
          <input className={inputClass} type="date" value={form.shipDate} onChange={set('shipDate')} required />
        </Field>
        <div className="space-y-3 sm:col-span-2">
          <ErrorText message={error} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Create order</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
