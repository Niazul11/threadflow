import { FormEvent, useState } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../api';
import { useLoad } from '../useLoad';
import type { Buyer, User } from '../types';
import { Button, Card, Empty, ErrorText, Field, inputClass, Modal, PageHeader } from '../components/ui';

const EMPTY = { name: '', code: '', country: '', contactEmail: '', contactPhone: '', address: '' };

export default function Buyers({ user }: { user: User }) {
  const { data: buyers, error, reload } = useLoad<Buyer[]>('/buyers');
  const [editing, setEditing] = useState<Buyer | 'new' | null>(null);
  const canEdit = user.role === 'admin' || user.role === 'merchandiser';

  return (
    <>
      <PageHeader
        title="Buyers"
        subtitle="Brands and retailers that place orders"
        action={canEdit && <Button onClick={() => setEditing('new')}><Plus size={16} /> Add buyer</Button>}
      />
      <ErrorText message={error} />

      <Card>
        {!buyers ? (
          <p className="text-slate-500">Loading...</p>
        ) : buyers.length === 0 ? (
          <Empty text="No buyers yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr>
                  <th className="pb-2 font-medium">Buyer</th>
                  <th className="pb-2 font-medium">Country</th>
                  <th className="pb-2 font-medium">Contact</th>
                  <th className="pb-2 text-right font-medium">Orders</th>
                  {canEdit && <th />}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {buyers.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2">
                      <p className="font-medium text-slate-800">{b.name}</p>
                      <p className="text-xs text-slate-500">{b.code}</p>
                    </td>
                    <td className="py-2 text-slate-700">{b.country}</td>
                    <td className="py-2 text-slate-700">
                      <p>{b.contactEmail}</p>
                      <p className="text-xs text-slate-500">{b.contactPhone}</p>
                    </td>
                    <td className="py-2 text-right text-slate-700">{b.orderCount}</td>
                    {canEdit && (
                      <td className="py-2 text-right">
                        <button onClick={() => setEditing(b)} className="text-sm text-indigo-600 hover:underline">
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editing && (
        <BuyerForm
          buyer={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </>
  );
}

function BuyerForm({ buyer, onClose, onSaved }: { buyer: Buyer | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState(buyer ?? EMPTY);
  const [error, setError] = useState('');
  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api(buyer ? `/buyers/${buyer.id}` : '/buyers', { method: buyer ? 'PUT' : 'POST', body: form });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Modal title={buyer ? 'Edit buyer' : 'Add buyer'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Buyer name">
          <input className={inputClass} value={form.name} onChange={set('name')} required />
        </Field>
        <Field label="Buyer code">
          <input className={inputClass} value={form.code} onChange={set('code')} disabled={!!buyer} required />
        </Field>
        <Field label="Country">
          <input className={inputClass} value={form.country} onChange={set('country')} required />
        </Field>
        <Field label="Email">
          <input className={inputClass} type="email" value={form.contactEmail} onChange={set('contactEmail')} />
        </Field>
        <Field label="Phone">
          <input className={inputClass} value={form.contactPhone} onChange={set('contactPhone')} />
        </Field>
        <Field label="Address">
          <input className={inputClass} value={form.address} onChange={set('address')} />
        </Field>
        <div className="space-y-3 sm:col-span-2">
          <ErrorText message={error} />
          <Button type="submit">Save buyer</Button>
        </div>
      </form>
    </Modal>
  );
}
