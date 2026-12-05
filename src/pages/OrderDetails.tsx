import { FormEvent, useState } from 'react';
import { api } from '../api';
import { useLoad } from '../useLoad';
import type { OrderDetails as Details, User } from '../types';
import { formatDate, formatMoney, formatNumber, percent } from '../format';
import { Button, Empty, ErrorText, inputClass, Modal, Progress, ResultBadge, StageBadge } from '../components/ui';

export default function OrderDetails({ id, user, onClose }: { id: string; user: User; onClose: () => void }) {
  const { data: order, error, reload } = useLoad<Details>(`/orders/${id}`);
  const canShip = user.role === 'admin' || user.role === 'merchandiser';

  return (
    <Modal title={order ? `Order ${order.poNumber}` : 'Order'} onClose={onClose}>
      <ErrorText message={error} />
      {!order ? (
        <p className="text-slate-500">Loading...</p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-3 text-sm sm:grid-cols-3">
            <Info label="Buyer" value={order.buyerName} />
            <Info label="Style" value={`${order.styleName} (${order.styleNumber})`} />
            <Info label="Colour" value={order.colorway || '-'} />
            <Info label="Quantity" value={`${formatNumber(order.totalQuantity)} pcs`} />
            <Info label="Unit price" value={`${order.unitPrice.toFixed(2)} ${order.currency}`} />
            <Info label="Order value" value={formatMoney(order.totalAmount, order.currency)} />
            <Info label="Order date" value={formatDate(order.orderDate)} />
            <Info label="Ship date" value={formatDate(order.shipDate)} />
            <div>
              <p className="text-slate-500">Stage</p>
              <StageBadge stage={order.stage} late={order.late} />
            </div>
          </div>

          <div className="space-y-3">
            <Step label="Produced" done={order.completedQuantity} total={order.totalQuantity} color="bg-amber-500" />
            <Step label="Passed QC" done={order.passedQcQuantity} total={order.totalQuantity} color="bg-sky-500" />
            <Step label="Shipped" done={order.shippedQuantity} total={order.totalQuantity} color="bg-emerald-500" />
          </div>

          {canShip && order.stage !== 'Shipped' && <ShipForm orderId={order.id} ready={order.passedQcQuantity - order.shippedQuantity} onShipped={reload} />}

          <div>
            <h3 className="mb-2 font-medium text-slate-800">Production output</h3>
            {order.production.length === 0 ? (
              <Empty text="No production recorded yet." />
            ) : (
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-slate-100">
                  {order.production.map((p) => (
                    <tr key={p.id}>
                      <td className="py-1.5 text-slate-700">{formatDate(p.date)}</td>
                      <td className="py-1.5 text-slate-700">{p.lineCode}</td>
                      <td className="py-1.5 text-right text-slate-800">{formatNumber(p.producedPcs)} pcs</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div>
            <h3 className="mb-2 font-medium text-slate-800">Quality checks</h3>
            {order.quality.length === 0 ? (
              <Empty text="No quality checks yet." />
            ) : (
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-slate-100">
                  {order.quality.map((q) => (
                    <tr key={q.id}>
                      <td className="py-1.5 text-slate-700">{formatDate(q.date)}</td>
                      <td className="py-1.5 text-slate-700">
                        {formatNumber(q.checkedPcs)} checked, {formatNumber(q.defectivePcs)} defective
                      </td>
                      <td className="py-1.5 text-right">
                        <ResultBadge result={q.result} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-slate-500">{label}</p>
      <p className="font-medium text-slate-800">{value}</p>
    </div>
  );
}

function Step({ label, done, total, color }: { label: string; done: number; total: number; color: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-slate-700">{label}</span>
        <span className="text-slate-500">
          {formatNumber(done)} / {formatNumber(total)} ({percent(done, total)}%)
        </span>
      </div>
      <Progress value={percent(done, total)} color={color} />
    </div>
  );
}

function ShipForm({ orderId, ready, onShipped }: { orderId: string; ready: number; onShipped: () => void }) {
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api(`/orders/${orderId}/ship`, { method: 'POST', body: { quantity } });
      setQuantity('');
      setError('');
      onShipped();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  if (ready <= 0) {
    return <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">No QC-passed pieces are waiting to be shipped.</p>;
  }

  return (
    <form onSubmit={submit} className="rounded-lg bg-slate-50 p-4">
      <p className="mb-2 text-sm text-slate-700">
        <span className="font-medium">{formatNumber(ready)}</span> QC-passed pieces are ready to ship.
      </p>
      <div className="flex gap-2">
        <input
          className={inputClass}
          type="number"
          min="1"
          max={ready}
          placeholder="Pieces to ship"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
        />
        <Button type="submit">Record shipment</Button>
      </div>
      <div className="mt-2">
        <ErrorText message={error} />
      </div>
    </form>
  );
}
