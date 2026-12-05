import { useLoad } from '../useLoad';
import type { Dashboard as DashboardData, Order } from '../types';
import { formatDate, formatMoney, formatNumber, percent } from '../format';
import { Card, Empty, ErrorText, PageHeader, Progress, StageBadge } from '../components/ui';

export default function Dashboard({ onOpenOrder }: { onOpenOrder: (id: string) => void }) {
  const { data, error } = useLoad<DashboardData>('/dashboard');

  if (error) return <ErrorText message={error} />;
  if (!data) return <p className="text-slate-500">Loading...</p>;

  const totalOrders = data.stages.reduce((n, s) => n + s.count, 0);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Overview of open orders" />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Open orders" value={formatNumber(data.openOrders)} />
        <Stat label="Open order value" value={formatMoney(data.openValue)} />
        <Stat
          label="Pieces produced"
          value={`${percent(data.piecesProduced, data.piecesOrdered)}%`}
          note={`${formatNumber(data.piecesProduced)} of ${formatNumber(data.piecesOrdered)}`}
        />
        <Stat label="Late orders" value={formatNumber(data.lateOrders.length)} warn={data.lateOrders.length > 0} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Orders by stage">
          <div className="space-y-3">
            {data.stages.map((s) => (
              <div key={s.stage}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-slate-700">{s.stage}</span>
                  <span className="font-medium text-slate-900">{s.count}</span>
                </div>
                <Progress value={percent(s.count, totalOrders)} />
              </div>
            ))}
          </div>
        </Card>

        <Card title="Shipping in the next 30 days">
          <OrderList orders={data.upcoming} empty="No shipments due in the next 30 days." onOpen={onOpenOrder} />
        </Card>

        {data.lateOrders.length > 0 && (
          <Card title="Late orders">
            <OrderList orders={data.lateOrders} empty="" onOpen={onOpenOrder} />
          </Card>
        )}
      </div>
    </>
  );
}

function Stat({ label, value, note, warn }: { label: string; value: string; note?: string; warn?: boolean }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-xl font-semibold sm:text-2xl ${warn ? 'text-red-600' : 'text-slate-900'}`}>{value}</p>
      {note && <p className="text-xs text-slate-500">{note}</p>}
    </div>
  );
}

function OrderList({ orders, empty, onOpen }: { orders: Order[]; empty: string; onOpen: (id: string) => void }) {
  if (orders.length === 0) return <Empty text={empty} />;
  return (
    <ul className="divide-y divide-slate-100">
      {orders.map((o) => (
        <li key={o.id}>
          <button onClick={() => onOpen(o.id)} className="flex w-full items-center justify-between gap-3 py-2 text-left hover:bg-slate-50">
            <div>
              <p className="text-sm font-medium text-slate-800">{o.poNumber}</p>
              <p className="text-xs text-slate-500">
                {o.buyerName} · ships {formatDate(o.shipDate)}
              </p>
            </div>
            <StageBadge stage={o.stage} late={o.late} />
          </button>
        </li>
      ))}
    </ul>
  );
}
