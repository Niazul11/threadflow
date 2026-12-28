import { useLoad } from '../useLoad';
import type { Dashboard as DashboardData, DashboardOrder } from '../types';
import { formatDate, formatMoney, formatNumber, percent } from '../format';
import { useCountUp } from '../lib/motion';
import { links } from '../lib/router';
import { ActivityList } from '../components/History';
import { OutputChart } from '../components/OutputChart';
import { Card, Empty, ErrorText, Loading, PageHeader } from '../components/ui';

// "Monday, 28 December 2026", in factory time.
function longToday() {
  const part = (options: Intl.DateTimeFormatOptions) => new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka', ...options });
  return `${part({ weekday: 'long' })}, ${part({ day: 'numeric', month: 'long', year: 'numeric' })}`;
}

export default function Dashboard() {
  const { data, error } = useLoad<DashboardData>('/dashboard');

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Today is ${longToday()}`} />
      <ErrorText message={error} />
      {!data ? <Loading rows={6} /> : <Content data={data} />}
    </>
  );
}

function CountUp({ value }: { value: number }) {
  return <>{formatNumber(useCountUp(value))}</>;
}

function Content({ data }: { data: DashboardData }) {
  const steps = [
    { label: 'Ordered', value: data.piecesOrdered, color: '#a3a9b1' },
    { label: 'Sewn', value: data.piecesProduced, color: '#e9b44c' },
    { label: 'Passed QC', value: data.piecesPassedQc, color: '#86b4ee' },
    { label: 'Shipped', value: data.piecesShipped, color: '#5fc48d' },
  ];

  return (
    <div className="space-y-6">
      {/* The pipeline: how many pieces of the open orders have reached each step. */}
      <section aria-labelledby="pipeline-title" className="rounded-2xl border border-loom-raised bg-loom p-6 text-loom-ink sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="pipeline-title" className="text-lg font-semibold">
            Pieces on the floor
          </h2>
          <p className="text-sm text-loom-muted">
            {formatNumber(data.openOrders)} open orders worth {formatMoney(data.openValue)}
          </p>
        </div>
        <ol className="relative mt-8 grid grid-cols-2 gap-y-8 md:grid-cols-4">
          <span className="absolute top-[7px] right-[12%] left-[12%] hidden border-t border-loom-raised md:block" aria-hidden />
          {steps.map((s) => (
            <li key={s.label} className="relative flex flex-col items-start md:items-center md:text-center">
              <span className="h-4 w-4 rounded-full border-[3px] bg-loom" style={{ borderColor: s.color }} aria-hidden />
              <span className="mt-4 font-display text-3xl font-semibold tabular-nums sm:text-4xl">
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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {data.daily.length > 1 && (
          <div className="grid xl:col-span-2">
            <OutputChart days={data.daily} />
          </div>
        )}
        <Attention late={data.lateOrders} risky={data.riskyOrders} />
      </div>

      {data.activity.length > 0 && (
        <Card title="Latest activity">
          <ActivityList entries={data.activity.slice(0, 5)} linked />
        </Card>
      )}
    </div>
  );
}

const shortDate = (iso: string) => formatDate(iso).replace(/ \d{4}$/, '');

// The orders somebody has to act on, with the reason in one sentence.
function Attention({ late, risky }: { late: DashboardOrder[]; risky: DashboardOrder[] }) {
  const orders = [...late, ...risky];
  return (
    <Card title="Needs attention" action={<span className="text-sm text-muted tabular-nums">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>}>
      {orders.length === 0 ? (
        <Empty text="Every order is on time." />
      ) : (
        <ul className="-my-3 divide-y divide-line">
          {orders.map((o) => (
            <li key={o.id} className="relative py-4 text-sm">
              <p className="flex items-baseline justify-between gap-3">
                <a href={links.order(o.id)} data-plain className="font-semibold after:absolute after:inset-0 hover:underline">
                  {o.styleName}
                </a>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${o.late ? 'bg-danger-soft text-danger' : 'border border-danger text-danger'}`}>{o.late ? 'Late' : 'At risk'}</span>
              </p>
              <p className="mt-0.5 text-xs text-muted">{o.poNumber}</p>
              <p className="mt-2">
                {o.late ? 'Was due' : 'Due'} {shortDate(o.shipDate)}
                {o.finishDate && `, sewing ends about ${shortDate(o.finishDate)}`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
