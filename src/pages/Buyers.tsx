import { FormEvent, useState } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../api';
import { useLoad } from '../useLoad';
import type { Buyer, User } from '../types';
import { Button, Card, Empty, ErrorText, Field, inputClass, Loading, Modal, PageHeader } from '../components/ui';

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
          <Loading />
        ) : buyers.length === 0 ? (
          <Empty text="No buyers yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Buyer</th>
                  <th>Country</th>
                  <th>Contact</th>
                  <th className="text-right">Orders</th>
                  {canEdit && <th />}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {buyers.map((b) => (
                  <tr key={b.id}>
                    <td >
                      <p className="font-medium text-ink">{b.name}</p>
                      <p className="text-xs text-muted">{b.code}</p>
                    </td>
                    <td >{b.country}</td>
                    <td >
                      <p>{b.contactEmail}</p>
                      <p className="text-xs text-muted">{b.contactPhone}</p>
                    </td>
                    <td className="text-right">{b.orderCount}</td>
                    {canEdit && (
                      <td className="text-right">
                        <button onClick={() => setEditing(b)} className="text-sm text-brand hover:underline">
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
