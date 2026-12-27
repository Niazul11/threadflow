import { AlertTriangle, CalendarClock, Gauge } from 'lucide-react';
import { useLoad } from '../useLoad';
import type { Dashboard as DashboardData, DashboardOrder, Stage } from '../types';
import { formatDate, formatMoney, formatNumber, percent } from '../format';
import { useCountUp } from '../lib/motion';
import { links } from '../lib/router';
import { ActivityLine } from '../components/History';
import { OutputChart } from '../components/OutputChart';
import { Card, Empty, ErrorText, Loading, PageHeader, StageBadge } from '../components/ui';

const STAGE_COLOR: Record<Stage, string> = {
  Pending: 'var(--tf-line)',
  'In production': 'var(--tf-warn)',
  'Ready to ship': 'var(--tf-brand)',
  'Partly shipped': 'var(--tf-ship)',
  Shipped: 'var(--tf-ok)',
};

export default function Dashboard() {
  const { data, error } = useLoad<DashboardData>('/dashboard');
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`${today}. Figures cover orders that are not fully shipped yet.`} />
      <ErrorText message={error} />
      {!data ? <Loading rows={6} /> : <Content data={data} />}
    </>
  );
}

function CountUp({ value }: { value: number }) {
  return <>{formatNumber(useCountUp(value))}</>;
}

function Content({ data }: { data: DashboardData }) {
  const total = data.stages.reduce((n, s) => n + s.count, 0);
  const steps = [
    { label: 'Ordered', value: data.piecesOrdered, color: 'var(--tf-muted)' },
    { label: 'Sewn', value: data.piecesProduced, color: 'var(--tf-warn)' },
    { label: 'Passed QC', value: data.piecesPassedQc, color: 'var(--tf-brand)' },
    { label: 'Shipped', value: data.piecesShipped, color: 'var(--tf-ok)' },
  ];

  return (
    <div className="space-y-6">
      {/* The pipeline: how many pieces of the open orders have reached each step. */}
      <section aria-labelledby="pipeline-title" className="rounded-2xl bg-loom p-6 text-loom-ink sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="pipeline-title" className="text-lg font-semibold">
            Pieces on the floor
          </h2>
          <p className="text-sm text-loom-muted">
            {formatNumber(data.openOrders)} open orders worth {formatMoney(data.openValue)}
          </p>
        </div>
        <ol className="relative mt-8 grid grid-cols-2 gap-y-8 md:grid-cols-4">
          <span className="absolute top-[7px] right-[12%] left-[12%] hidden border-t-2 border-dashed border-loom-muted/40 md:block" aria-hidden />
          <span className="sew absolute top-[7px] right-[12%] left-[12%] hidden border-t-2 border-dashed border-chalk md:block" aria-hidden />
          {steps.map((s, i) => (
            <li key={s.label} style={{ animationDelay: `${i * 0.35}s` }} className="rise relative flex flex-col items-start md:items-center md:text-center">
              <span className="h-4 w-4 rounded-full border-[3px] bg-loom" style={{ borderColor: s.color }} aria-hidden />
              <span className="mt-4 font-display text-3xl font-bold tabular-nums sm:text-4xl" style={{ fontStretch: '85%' }}>
                <CountUp value={s.value} />
              </span>
              <span className="mt-1 text-sm text-loom-muted">
                {s.label}
                {s.label !== 'Ordered' && <span className="sr-only">,</span>}
                {s.label !== 'Ordered' && ` ${percent(s.value, data.piecesOrdered)}%`}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {data.daily.length > 1 && <OutputChart days={data.daily} />}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <Card title="Orders by stage">
            {total === 0 ? (
              <Empty text="No orders yet." />
            ) : (
              <>
                <div className="sew flex h-3 overflow-hidden rounded-full bg-sunken" aria-hidden>
                  {data.stages.map((s) => (s.count > 0 ? <span key={s.stage} style={{ width: `${percent(s.count, total)}%`, background: STAGE_COLOR[s.stage] }} className="border-r-2 border-surface last:border-r-0" /> : null))}
                </div>
                <ul className="mt-5 divide-y divide-line">
                  {data.stages.map((s) => (
                    <li key={s.stage} className="flex items-center justify-between py-2.5 text-sm">
                      <span className="flex items-center gap-2.5">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: STAGE_COLOR[s.stage] }} aria-hidden />
                        {s.stage}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {s.count} <span className="font-normal text-muted">{s.count === 1 ? 'order' : 'orders'}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
          {data.activity.length > 0 && (
            <Card title="Latest activity">
              <ol className="-my-3 divide-y divide-line">
                {data.activity.map((a) => (
                  <ActivityLine key={a.id} entry={a} orderId={a.orderId} />
                ))}
              </ol>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {data.lateOrders.length > 0 && (
            <Card title="Late orders" action={<AlertTriangle size={18} className="text-danger" aria-hidden />}>
              <OrderList orders={data.lateOrders} />
            </Card>
          )}
          {data.riskyOrders.length > 0 && (
            <Card title="At risk of being late" action={<Gauge size={18} className="text-danger" aria-hidden />}>
              <OrderList orders={data.riskyOrders} showFinish />
            </Card>
          )}
          <Card title="Shipping in the next 30 days" action={<CalendarClock size={18} className="text-muted" aria-hidden />}>
            {data.upcoming.length === 0 ? <Empty text="Nothing is due to ship in the next 30 days." /> : <OrderList orders={data.upcoming} />}
          </Card>
        </div>
      </div>
    </div>
  );
}

function OrderList({ orders, showFinish = false }: { orders: DashboardOrder[]; showFinish?: boolean }) {
  return (
    <ul className="-my-2 divide-y divide-line">
      {orders.map((o) => (
        <li key={o.id} className="relative flex items-center justify-between gap-3 py-3 hover:bg-sunken/60">
          <div className="min-w-0">
            <a href={links.order(o.id)} data-plain className="text-sm font-semibold after:absolute after:inset-0">
              {o.poNumber}
            </a>
            <p className="truncate text-xs text-muted">
              {o.buyerName}, {o.styleName}, ships {formatDate(o.shipDate)}
            </p>
            {showFinish && o.finishDate && <p className="text-xs font-medium text-danger">At this pace, sewing ends on {formatDate(o.finishDate)}</p>}
          </div>
          <span className="shrink-0">
            {/* The card's title already says late or at risk; only the shipping list needs the second badge. */}
            <StageBadge stage={o.stage} atRisk={o.atRisk && !showFinish} />
          </span>
        </li>
      ))}
    </ul>
  );
}
