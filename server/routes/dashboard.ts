import { Router } from 'express';
import { query } from '../db.js';
import { factoryDate, ORDER_COLUMNS, OrderRow, withStage } from '../orders.js';

export const dashboardRouter = Router();

dashboardRouter.get('/', async (_req, res) => {
  const orders = (await query<OrderRow>(`SELECT ${ORDER_COLUMNS} FROM "Order"`)).map(withStage);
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
    upcoming: open.filter((o) => o.shipDate >= today && o.shipDate <= in30Days),
    stages,
  });
});
