import { FormEvent, useState } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../api';
import { useLoad } from '../useLoad';
import type { Buyer, Order, Stage, User } from '../types';
import { formatDate, formatMoney, formatNumber, percent, today } from '../format';
import { Button, Card, Empty, ErrorText, Field, inputClass, Modal, PageHeader, Progress, StageBadge } from '../components/ui';

const FILTERS: (Stage | 'All')[] = ['All', 'Pending', 'In production', 'Ready to ship', 'Partly shipped', 'Shipped'];

export default function Orders({ user, onOpenOrder }: { user: User; onOpenOrder: (id: string) => void }) {
  const { data: orders, error, reload } = useLoad<Order[]>('/orders');
  const [filter, setFilter] = useState<Stage | 'All'>('All');
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const canCreate = user.role === 'admin' || user.role === 'merchandiser';

  const text = search.trim().toLowerCase();
  const shown = (orders ?? []).filter(
    (o) =>
      (filter === 'All' || o.stage === filter) &&
      (!text || [o.poNumber, o.buyerName, o.styleNumber, o.styleName].some((v) => v.toLowerCase().includes(text))),
  );

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Purchase orders from buyers and their progress"
        action={canCreate && <Button onClick={() => setCreating(true)}><Plus size={16} /> New order</Button>}
      />
      <ErrorText message={error} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1 text-sm ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}
          >
            {f}
          </button>
        ))}
        <input
          className={`${inputClass} ml-auto max-w-xs`}
          placeholder="Search PO, buyer or style"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card>
        {!orders ? (
          <p className="text-slate-500">Loading...</p>
        ) : shown.length === 0 ? (
          <Empty text="No orders match." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr>
                  <th className="pb-2 font-medium">PO / Buyer</th>
                  <th className="pb-2 font-medium">Style</th>
                  <th className="pb-2 text-right font-medium">Quantity</th>
                  <th className="w-40 pb-2 font-medium">Produced</th>
                  <th className="pb-2 font-medium">Ship date</th>
                  <th className="pb-2 font-medium">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((o) => (
                  <tr key={o.id} onClick={() => onOpenOrder(o.id)} className="cursor-pointer hover:bg-slate-50">
                    <td className="py-2">
                      <p className="font-medium text-slate-800">{o.poNumber}</p>
                      <p className="text-xs text-slate-500">{o.buyerName}</p>
                    </td>
                    <td className="py-2 text-slate-700">
                      <p>{o.styleName}</p>
                      <p className="text-xs text-slate-500">{o.styleNumber}</p>
                    </td>
                    <td className="py-2 text-right text-slate-700">{formatNumber(o.totalQuantity)}</td>
                    <td className="py-2">
                      <Progress value={percent(o.completedQuantity, o.totalQuantity)} />
                      <p className="mt-1 text-xs text-slate-500">{percent(o.completedQuantity, o.totalQuantity)}%</p>
                    </td>
                    <td className="py-2 text-slate-700">{formatDate(o.shipDate)}</td>
                    <td className="py-2">
                      <StageBadge stage={o.stage} late={o.late} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {creating && (
        <NewOrder
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            reload();
          }}
        />
      )}
    </>
  );
}

function NewOrder({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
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
      onSaved();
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
          <p className="py-2 text-sm font-medium text-slate-800">{value > 0 ? formatMoney(value) : '-'}</p>
        </Field>
        <Field label="Order date">
          <input className={inputClass} type="date" value={form.orderDate} onChange={set('orderDate')} required />
        </Field>
        <Field label="Ship date">
          <input className={inputClass} type="date" value={form.shipDate} onChange={set('shipDate')} required />
        </Field>
        <div className="space-y-3 sm:col-span-2">
          <ErrorText message={error} />
          <Button type="submit">Create order</Button>
        </div>
      </form>
    </Modal>
  );
}
