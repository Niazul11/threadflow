import { FormEvent, useState } from 'react';
import { api } from '../api';
import { useLoad } from '../useLoad';
import type { Line, Order, OutputEntry, User } from '../types';
import { formatDate, formatNumber, percent, today } from '../format';
import { Button, Card, Empty, ErrorText, Field, inputClass, PageHeader } from '../components/ui';

export default function Production({ user }: { user: User }) {
  const { data: entries, error, reload } = useLoad<OutputEntry[]>('/production/output');
  const canRecord = user.role === 'admin' || user.role === 'production';

  return (
    <>
      <PageHeader title="Production" subtitle="Daily sewing output for each order" />
      <ErrorText message={error} />
      <div className="grid gap-6 lg:grid-cols-3">
        {canRecord && (
          <div className="lg:col-span-1">
            <OutputForm onSaved={reload} />
          </div>
        )}
        <div className={canRecord ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <Card title="Recent output">
            {!entries ? (
              <p className="text-slate-500">Loading...</p>
            ) : entries.length === 0 ? (
              <Empty text="No output recorded yet." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="pb-2 font-medium">Date</th>
                      <th className="pb-2 font-medium">PO</th>
                      <th className="pb-2 font-medium">Line</th>
                      <th className="pb-2 text-right font-medium">Produced</th>
                      <th className="pb-2 text-right font-medium">Target</th>
                      <th className="pb-2 text-right font-medium">Efficiency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {entries.map((e) => (
                      <tr key={e.id}>
                        <td className="py-2 text-slate-700">{formatDate(e.date)}</td>
                        <td className="py-2 text-slate-800">{e.poNumber}</td>
                        <td className="py-2 text-slate-700">{e.lineCode}</td>
                        <td className="py-2 text-right text-slate-800">{formatNumber(e.producedPcs)}</td>
                        <td className="py-2 text-right text-slate-700">{formatNumber(e.targetPcs)}</td>
                        <td className="py-2 text-right text-slate-700">{percent(e.producedPcs, e.targetPcs)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

function OutputForm({ onSaved }: { onSaved: () => void }) {
  const { data: orders, reload: reloadOrders } = useLoad<Order[]>('/orders');
  const { data: lines } = useLoad<Line[]>('/production/lines');
  const [form, setForm] = useState({ orderId: '', lineCode: '', date: today(), producedPcs: '', targetPcs: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const openOrders = (orders ?? []).filter((o) => o.completedQuantity < o.totalQuantity);
  const selected = openOrders.find((o) => o.id === form.orderId);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api('/production/output', { method: 'POST', body: form });
      setMessage('Output saved.');
      setForm({ ...form, producedPcs: '' });
      onSaved();
      reloadOrders();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Card title="Record output">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Order">
          <select className={inputClass} value={form.orderId} onChange={set('orderId')} required>
            <option value="">Choose an order</option>
            {openOrders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.poNumber} · {o.styleName}
              </option>
            ))}
          </select>
        </Field>
        {selected && (
          <p className="text-xs text-slate-500">
            {formatNumber(selected.totalQuantity - selected.completedQuantity)} pieces left to produce
          </p>
        )}
        <Field label="Sewing line">
          <select className={inputClass} value={form.lineCode} onChange={set('lineCode')} required>
            <option value="">Choose a line</option>
            {lines?.map((l) => (
              <option key={l.lineCode} value={l.lineCode}>
                {l.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Date">
          <input className={inputClass} type="date" value={form.date} onChange={set('date')} required />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Produced (pcs)">
            <input className={inputClass} type="number" min="1" value={form.producedPcs} onChange={set('producedPcs')} required />
          </Field>
          <Field label="Target (pcs)">
            <input className={inputClass} type="number" min="1" value={form.targetPcs} onChange={set('targetPcs')} required />
          </Field>
        </div>
        <ErrorText message={error} />
        {message && <p className="text-sm text-emerald-700">{message}</p>}
        <Button type="submit">Save output</Button>
      </form>
    </Card>
  );
}
