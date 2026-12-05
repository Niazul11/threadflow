import { FormEvent, useState } from 'react';
import { api } from '../api';
import { useLoad } from '../useLoad';
import type { Order, QualityCheck, User } from '../types';
import { formatDate, formatNumber, today } from '../format';
import { Button, Card, Empty, ErrorText, Field, inputClass, PageHeader, ResultBadge } from '../components/ui';

// Same rule as the server: a batch passes when at most 2.5% of checked pieces are defective.
const MAX_DEFECT_RATE = 2.5;

export default function Quality({ user }: { user: User }) {
  const { data: checks, error, reload } = useLoad<QualityCheck[]>('/production/quality');
  const canRecord = user.role === 'admin' || user.role === 'production';

  return (
    <>
      <PageHeader title="Quality check" subtitle={`Final inspection of finished pieces. A batch passes at ${MAX_DEFECT_RATE}% defects or less.`} />
      <ErrorText message={error} />
      <div className="grid gap-6 lg:grid-cols-3">
        {canRecord && (
          <div className="lg:col-span-1">
            <QualityForm onSaved={reload} />
          </div>
        )}
        <div className={canRecord ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <Card title="Recent checks">
            {!checks ? (
              <p className="text-slate-500">Loading...</p>
            ) : checks.length === 0 ? (
              <Empty text="No quality checks yet." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="pb-2 font-medium">Date</th>
                      <th className="pb-2 font-medium">PO</th>
                      <th className="pb-2 text-right font-medium">Checked</th>
                      <th className="pb-2 text-right font-medium">Defective</th>
                      <th className="pb-2 font-medium">Inspector</th>
                      <th className="pb-2 font-medium">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {checks.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2 text-slate-700">{formatDate(c.date)}</td>
                        <td className="py-2 text-slate-800">{c.poNumber}</td>
                        <td className="py-2 text-right text-slate-800">{formatNumber(c.checkedPcs)}</td>
                        <td className="py-2 text-right text-slate-700">{formatNumber(c.defectivePcs)}</td>
                        <td className="py-2 text-slate-700">{c.inspector}</td>
                        <td className="py-2">
                          <ResultBadge result={c.result} />
                        </td>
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

function QualityForm({ onSaved }: { onSaved: () => void }) {
  const { data: orders, reload: reloadOrders } = useLoad<Order[]>('/orders');
  const [form, setForm] = useState({ orderId: '', date: today(), checkedPcs: '', defectivePcs: '0' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const waitingOrders = (orders ?? []).filter((o) => o.completedQuantity > o.passedQcQuantity);
  const selected = waitingOrders.find((o) => o.id === form.orderId);
  const checked = Number(form.checkedPcs);
  const rate = checked > 0 ? (Number(form.defectivePcs) / checked) * 100 : 0;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { result } = await api<{ result: string }>('/production/quality', { method: 'POST', body: form });
      setMessage(result === 'Pass' ? 'Batch passed. Good pieces added to QC-passed.' : 'Batch failed. Pieces go back for repair.');
      setForm({ ...form, checkedPcs: '', defectivePcs: '0' });
      onSaved();
      reloadOrders();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Card title="Record a check">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Order">
          <select className={inputClass} value={form.orderId} onChange={set('orderId')} required>
            <option value="">Choose an order</option>
            {waitingOrders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.poNumber} · {o.styleName}
              </option>
            ))}
          </select>
        </Field>
        {selected && (
          <p className="text-xs text-slate-500">
            {formatNumber(selected.completedQuantity - selected.passedQcQuantity)} produced pieces waiting for QC
          </p>
        )}
        <Field label="Date">
          <input className={inputClass} type="date" value={form.date} onChange={set('date')} required />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Checked (pcs)">
            <input className={inputClass} type="number" min="1" value={form.checkedPcs} onChange={set('checkedPcs')} required />
          </Field>
          <Field label="Defective (pcs)">
            <input className={inputClass} type="number" min="0" value={form.defectivePcs} onChange={set('defectivePcs')} required />
          </Field>
        </div>
        {checked > 0 && (
          <p className={`text-sm ${rate <= MAX_DEFECT_RATE ? 'text-emerald-700' : 'text-red-700'}`}>
            Defect rate {rate.toFixed(1)}%: {rate <= MAX_DEFECT_RATE ? 'will pass' : 'will fail'}
          </p>
        )}
        <ErrorText message={error} />
        {message && <p className="text-sm text-emerald-700">{message}</p>}
        <Button type="submit">Save check</Button>
      </form>
    </Card>
  );
}
