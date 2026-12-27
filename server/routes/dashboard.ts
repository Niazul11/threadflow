import { Router } from 'express';
import { latestActivity } from '../activity.js';
import { query } from '../db.js';
import { forecastOf, loadPaces } from '../forecast.js';
import { factoryDate, ORDER_COLUMNS, OrderRow, withStage } from '../orders.js';

export const dashboardRouter = Router();

dashboardRouter.get('/', async (_req, res) => {
  const [rows, paces, activity, daily] = await Promise.all([
    query<OrderRow>(`SELECT ${ORDER_COLUMNS} FROM "Order"`),
    loadPaces(),
    latestActivity(6),
    // The last 14 days on which something was sewn, so holidays leave no gaps.
    query(`SELECT "date", SUM("totalDailyPcs")::int AS "produced", SUM("targetPcs")::int AS "target"
           FROM "SewingEntry" GROUP BY "date" ORDER BY "date" DESC LIMIT 14`),
  ]);
  const orders = rows.map((o) => {
    const forecast = forecastOf(o, paces.get(o.poNumber));
    return { ...withStage(o), atRisk: forecast?.atRisk ?? false, finishDate: forecast?.finishDate ?? null };
  });
  const open = orders.filter((o) => o.stage !== 'Shipped');

  const sum = (list: OrderRow[], key: keyof OrderRow) => list.reduce((total, o) => total + Number(o[key]), 0);
  const stages = ['Pending', 'In production', 'Ready to ship', 'Partly shipped', 'Shipped'].map((stage) => ({
    stage,
    count: orders.filter((o) => o.stage === stage).length,
  }));

  const today = factoryDate();
  const in30Days = factoryDate(new Date(Date.now() + 30 * 86400000));

  res.json({
    openOrders: open.length,
    openValue: sum(open, 'totalAmount'),
    piecesOrdered: sum(open, 'totalQuantity'),
    piecesProduced: sum(open, 'completedQuantity'),
    piecesPassedQc: sum(open, 'passedQcQuantity'),
    piecesShipped: sum(open, 'shippedQuantity'),
    lateOrders: open.filter((o) => o.late),
    riskyOrders: open.filter((o) => o.atRisk),
    upcoming: open.filter((o) => o.shipDate >= today && o.shipDate <= in30Days),
    stages,
    activity,
    daily: daily.reverse(),
  });
});
