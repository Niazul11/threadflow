import { FormEvent, useState } from 'react';
import { ChevronLeft, Truck } from 'lucide-react';
import { api } from '../api';
import { useLoad } from '../useLoad';
import type { Forecast, OrderDetails as Details, User } from '../types';
import { formatDate, formatMoney, formatNumber, percent } from '../format';
import { links } from '../lib/router';
import { useToast } from '../lib/toast';
import { History } from '../components/History';
import { Button, Card, Empty, ErrorText, inputClass, Loading, ResultBadge, Seam, StageBadge } from '../components/ui';

export default function OrderDetails({ id, user, panel = false }: { id: string; user: User; panel?: boolean }) {
  const { data: order, error, reload } = useLoad<Details>(`/orders/${encodeURIComponent(id)}`);
  const canShip = user.role === 'admin' || user.role === 'merchandiser';

  return (
    <>
      {!panel && (
        <a href={links.page('orders')} data-plain className="mb-4 inline-flex items-center gap-1 rounded-lg text-sm font-medium text-muted hover:text-ink">
          <ChevronLeft size={16} aria-hidden /> All orders
        </a>
      )}
      <ErrorText message={error} />

      {!order ? (
        !error && <Loading rows={6} />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              {!panel && (
                <h1 id="page-title" tabIndex={-1} className="text-3xl font-semibold sm:text-[2.1rem]">
                  {order.poNumber}
                </h1>
              )}
              <p className={panel ? 'text-base font-medium' : 'mt-1 text-muted'}>
                {order.styleName} for {order.buyerName}
              </p>
            </div>
            <StageBadge stage={order.stage} late={order.late} atRisk={order.atRisk} />
          </div>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
            <Info label="Pieces ordered" value={formatNumber(order.totalQuantity)} />
            <Info label="Order value" value={formatMoney(order.totalAmount, order.currency)} />
            <Info label="Unit price" value={`${order.unitPrice.toFixed(2)} ${order.currency}`} />
            <Info label="Ship date" value={formatDate(order.shipDate)} alert={order.late} />
            <Info label="Style number" value={order.styleNumber} />
            <Info label="Colour" value={order.colorway || 'Not set'} />
            <Info label="Buyer" value={order.buyerName} />
            <Info label="Order date" value={formatDate(order.orderDate)} />
          </dl>

          {order.forecast && <ForecastPanel forecast={order.forecast} shipDate={order.shipDate} />}

          <div className={`grid grid-cols-1 gap-6 ${panel ? '' : 'lg:grid-cols-[1.4fr_1fr]'}`}>
            <Card title="Progress">
              <div className="space-y-6">
                <Step label="Sewn" done={order.completedQuantity} total={order.totalQuantity} tone="warn" />
                <Step label="Passed quality check" done={order.passedQcQuantity} total={order.totalQuantity} tone="brand" />
                <Step label="Shipped" done={order.shippedQuantity} total={order.totalQuantity} tone="ok" />
              </div>
            </Card>
            {canShip && order.stage !== 'Shipped' ? (
              <ShipForm orderId={order.id} ready={order.passedQcQuantity - order.shippedQuantity} onShipped={reload} />
            ) : (
              <Card title="Shipment">
                <p className="text-sm text-muted">
                  {order.stage === 'Shipped' ? 'All pieces of this order have been shipped.' : 'Only merchandisers and admins can record shipments.'}
                </p>
              </Card>
            )}
          </div>

          <div className={`grid grid-cols-1 items-start gap-6 ${panel ? '' : 'lg:grid-cols-2'}`}>
            <Card title="Sewing output" flush>
              {order.production.length === 0 ? (
                <Empty text="No sewing output recorded yet." />
              ) : (
                <div className="overflow-x-auto px-5 pt-4 pb-1">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Line</th>
                        <th className="text-right">Pieces</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {order.production.map((p) => (
                        <tr key={p.id}>
                          <td>{formatDate(p.date)}</td>
                          <td>{p.lineCode}</td>
                          <td className="text-right font-semibold">{formatNumber(p.producedPcs)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <div className="space-y-6">
              <Card title="Quality checks" flush>
                {order.quality.length === 0 ? (
                  <Empty text="No quality checks yet." />
                ) : (
                  <div className="overflow-x-auto px-5 pt-4 pb-1">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th className="text-right">Checked</th>
                          <th className="text-right">Defective</th>
                          <th>Result</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {order.quality.map((q) => (
                          <tr key={q.id}>
                            <td>{formatDate(q.date)}</td>
                            <td className="text-right">{formatNumber(q.checkedPcs)}</td>
                            <td className="text-right">{formatNumber(q.defectivePcs)}</td>
                            <td>
                              <ResultBadge result={q.result} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
              <History entries={order.history} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Says in one sentence whether the sewing will be done before the ship date.
function ForecastPanel({ forecast: f, shipDate }: { forecast: Forecast; shipDate: string }) {
  const problem = f.atRisk || f.daysLeft === 0;
  let message = 'No sewing output yet, so there is no pace to judge by.';
  if (f.finishDate) {
    message = `At this pace, sewing ends on ${formatDate(f.finishDate)}, `;
    message += f.finishDate > shipDate ? 'after the ship date.' : 'in time for the ship date.';
  }

  return (
    <section aria-labelledby="forecast-title" className={`rounded-2xl border bg-surface p-5 ${problem ? 'border-danger' : 'border-line'}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
        <div className="max-w-md">
          <h2 id="forecast-title" className="text-base font-semibold">
            Will it be ready in time?
          </h2>
          <p className={`mt-1 text-sm ${problem ? 'font-medium text-danger' : 'text-muted'}`}>{message}</p>
        </div>
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          <Figure label="Left to sew" value={formatNumber(f.left)} />
          <Figure label="Sewn per day" value={f.perDay === null ? '-' : formatNumber(f.perDay)} />
          <Figure label="Needed per day" value={f.neededPerDay === null ? '-' : formatNumber(f.neededPerDay)} />
          <Figure label="Days left" value={formatNumber(f.daysLeft)} />
        </dl>
      </div>
    </section>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="mt-0.5 font-display text-2xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function Info({ label, value, alert }: { label: string; value: string; alert?: boolean }) {
  return (
    <div className="bg-surface px-5 py-4">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className={`mt-1 font-semibold ${alert ? 'text-danger' : ''}`}>{value}</dd>
    </div>
  );
}

function Step({ label, done, total, tone }: { label: string; done: number; total: number; tone: 'warn' | 'brand' | 'ok' }) {
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-sm text-muted tabular-nums">
          <span className="font-display text-lg font-semibold text-ink">{formatNumber(done)}</span> of {formatNumber(total)}, {percent(done, total)}%
        </span>
      </div>
      <Seam done={done} total={total} tone={tone} label={label} />
    </div>
  );
}

function ShipForm({ orderId, ready, onShipped }: { orderId: string; ready: number; onShipped: () => void }) {
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');
  const toast = useToast();

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api(`/orders/${orderId}/ship`, { method: 'POST', body: { quantity } });
      toast(`${formatNumber(Number(quantity))} pieces shipped`);
      setQuantity('');
      setError('');
      onShipped();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Card title="Record a shipment" action={<Truck size={18} className="text-muted" aria-hidden />}>
      {ready <= 0 ? (
        <p className="text-sm text-muted">No pieces are ready to ship. Pieces become ready after they pass the quality check.</p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <p className="text-sm">
            <span className="font-display text-2xl font-semibold">{formatNumber(ready)}</span> <span className="text-muted">pieces passed QC and are ready to ship.</span>
          </p>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Pieces to ship</span>
            <div className="flex gap-2">
              <input className={inputClass} type="number" min="1" max={ready} value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
              <Button type="button" variant="secondary" onClick={() => setQuantity(String(ready))}>
                All
              </Button>
            </div>
          </label>
          <ErrorText message={error} />
          <Button type="submit" className="w-full">
            Record shipment
          </Button>
        </form>
      )}
    </Card>
  );
}
