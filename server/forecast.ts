// Works out whether an order will be sewn before its ship date, from the pace of the sewing so far.
import { query } from './db.js';
import { factoryDate, isLate, OrderRow } from './orders.js';

export interface Pace {
  pieces: number; // sewn so far
  days: number; // days on which something was sewn
}

export interface Forecast {
  left: number; // pieces still to sew
  daysLeft: number; // days from today to the ship date, 0 when it has passed
  neededPerDay: number | null; // to finish by the ship date
  perDay: number | null; // average of the days with output so far
  finishDate: string | null; // when the last piece is sewn at that average
  atRisk: boolean; // not late yet, but it will be at this pace
}

const DAY = 86_400_000;
const time = (date: string) => Date.parse(`${date}T00:00:00Z`);

// Returns null when there is nothing left to sew.
export function forecastOf(o: OrderRow, pace?: Pace, today = factoryDate()): Forecast | null {
  const left = o.totalQuantity - o.completedQuantity;
  if (left <= 0) return null;

  const daysLeft = Math.max(0, Math.round((time(o.shipDate) - time(today)) / DAY));
  const perDay = pace && pace.days > 0 ? pace.pieces / pace.days : 0;
  const finishDate = perDay > 0 ? new Date(time(today) + Math.ceil(left / perDay) * DAY).toISOString().slice(0, 10) : null;

  return {
    left,
    daysLeft,
    neededPerDay: daysLeft > 0 ? Math.ceil(left / daysLeft) : null,
    perDay: perDay > 0 ? Math.round(perDay) : null,
    finishDate,
    atRisk: finishDate !== null && finishDate > o.shipDate && !isLate(o, today),
  };
}

// The pace of every order that has sewing output, by PO number.
export async function loadPaces(): Promise<Map<string, Pace>> {
  const rows = await query<{ poNumber: string } & Pace>(
    `SELECT "poNumber", SUM("totalDailyPcs")::int AS "pieces", COUNT(DISTINCT "date")::int AS "days"
     FROM "SewingEntry" GROUP BY "poNumber"`,
  );
  return new Map(rows.map((r) => [r.poNumber, r]));
}
