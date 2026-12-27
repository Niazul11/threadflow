import { Router } from 'express';
import { randomUUID } from 'crypto';
import { Query, query, queryOne, transaction } from '../db.js';
import { RequestError } from '../errors.js';
import { describe, logActivity, orderActivity } from '../activity.js';
import { allow, AuthRequest } from '../auth.js';
import { forecastOf, loadPaces } from '../forecast.js';
import { ORDER_COLUMNS, OrderRow, stageOf, withStage } from '../orders.js';

const MAX_PIECES = 10_000_000;

export const ordersRouter = Router();

ordersRouter.get('/', async (_req, res) => {
  const [orders, paces] = await Promise.all([
    query<OrderRow>(`SELECT ${ORDER_COLUMNS} FROM "Order" ORDER BY "shipDate"`),
    loadPaces(),
  ]);
  res.json(orders.map((o) => ({ ...withStage(o), atRisk: forecastOf(o, paces.get(o.poNumber))?.atRisk ?? false })));
});

ordersRouter.get('/:id', async (req, res) => {
  const order = await queryOne<OrderRow>(`SELECT ${ORDER_COLUMNS} FROM "Order" WHERE "id" = $1`, [req.params.id]);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const production = await query(
    `SELECT "id", "date", "lineCode", "totalDailyPcs" AS "producedPcs", "targetPcs", "supervisor"
     FROM "SewingEntry" WHERE "poNumber" = $1 ORDER BY "date" DESC`,
    [order.poNumber],
  );
  const quality = await query(
    `SELECT "id", "date", "sampleSize" AS "checkedPcs", "totalDefects" AS "defectivePcs", "result", "inspector"
     FROM "QcInspection" WHERE "poNumber" = $1 ORDER BY "date" DESC`,
    [order.poNumber],
  );
  const history = await orderActivity(order.poNumber);
  const pace = {
    pieces: production.reduce((sum, p) => sum + p.producedPcs, 0),
    days: new Set(production.map((p) => p.date)).size,
  };
  const forecast = forecastOf(order, pace);
  res.json({ ...withStage(order), atRisk: forecast?.atRisk ?? false, forecast, production, quality, history });
});

ordersRouter.post('/', allow('merchandiser'), async (req: AuthRequest, res) => {
  const body = req.body ?? {};
  const poNumber = String(body.poNumber ?? '').trim().toUpperCase();
  const styleNumber = String(body.styleNumber ?? '').trim().toUpperCase();
  const styleName = String(body.styleName ?? '').trim();
  const colorway = String(body.colorway ?? '').trim();
  const orderDate = String(body.orderDate ?? '');
  const shipDate = String(body.shipDate ?? '');
  const totalQuantity = Math.round(Number(body.totalQuantity));
  const unitPrice = Number(body.unitPrice);

  if (!poNumber || !styleNumber || !styleName) return res.status(400).json({ error: 'PO number and style are required' });
  if (!isDate(orderDate) || !isDate(shipDate)) return res.status(400).json({ error: 'Order date and ship date are required' });
  if (shipDate < orderDate) return res.status(400).json({ error: 'Ship date cannot be before the order date' });
  if (!(totalQuantity > 0)) return res.status(400).json({ error: 'Quantity must be more than 0' });
  if (totalQuantity > MAX_PIECES) return res.status(400).json({ error: 'Quantity is too large' });
  if (!(unitPrice > 0)) return res.status(400).json({ error: 'Unit price must be more than 0' });

  const buyer = await queryOne('SELECT "id", "name" FROM "Buyer" WHERE "id" = $1', [body.buyerId]);
  if (!buyer) return res.status(400).json({ error: 'Please choose a buyer' });

  const totalAmount = Math.round(totalQuantity * unitPrice * 100) / 100;
  const order = await transaction(async (q) => {
    const [created] = await q<OrderRow>(
      `INSERT INTO "Order" ("id", "poNumber", "buyerId", "buyerName", "styleId", "styleNumber", "styleName", "colorway",
         "orderDate", "shipDate", "totalQuantity", "unitPrice", "currency", "totalAmount", "status")
       VALUES ($1, $2, $3, $4, $5, $5, $6, $7, $8, $9, $10, $11, 'USD', $12, 'Pending')
       ON CONFLICT ("poNumber") DO NOTHING
       RETURNING ${ORDER_COLUMNS}`,
      [randomUUID(), poNumber, buyer.id, buyer.name, styleNumber, styleName, colorway, orderDate, shipDate,
        totalQuantity, unitPrice, totalAmount],
    );
    if (created) await logActivity(q, 'created', created.poNumber, req.user!.name, describe.created(totalQuantity));
    return created;
  });
  // No row back means the PO number is already used, even when two people save it at the same moment.
  if (!order) return res.status(400).json({ error: 'This PO number already exists' });
  res.status(201).json(withStage(order));
});

// Records a shipment: adds to the shipped quantity (only pieces that passed QC can be shipped).
ordersRouter.post('/:id/ship', allow('merchandiser'), async (req: AuthRequest, res) => {
  const quantity = Math.round(Number(req.body?.quantity));
  if (!(quantity > 0)) return res.status(400).json({ error: 'Quantity must be more than 0' });

  const updated = await transaction(async (q) => {
    const order = await lockOrder(q, req.params.id);
    if (!order) throw new RequestError(404, 'Order not found');

    const available = order.passedQcQuantity - order.shippedQuantity;
    if (quantity > available) throw new RequestError(400, `Only ${available} QC-passed pieces are ready to ship`);

    const next = { ...order, shippedQuantity: order.shippedQuantity + quantity };
    await saveProgress(q, next);
    await logActivity(q, 'shipped', order.poNumber, req.user!.name, describe.shipped(quantity));
    return next;
  });
  res.json(withStage(updated));
});

// Reads an order and locks its row until the transaction ends, so two people saving at the same time
// take turns instead of overwriting each other's quantities.
export async function lockOrder(q: Query, id: unknown): Promise<OrderRow | undefined> {
  const [order] = await q<OrderRow>(`SELECT ${ORDER_COLUMNS} FROM "Order" WHERE "id" = $1 FOR UPDATE`, [id]);
  return order;
}

// Saves the quantities and keeps the stored status in step with them.
export async function saveProgress(q: Query, o: OrderRow) {
  await q(
    `UPDATE "Order" SET "completedQuantity" = $2, "passedQcQuantity" = $3, "shippedQuantity" = $4, "status" = $5
     WHERE "id" = $1`,
    [o.id, o.completedQuantity, o.passedQcQuantity, o.shippedQuantity, stageOf(o)],
  );
}

export function isDate(value: string) {
  // Turning the text into a date and back rejects days that do not exist, such as 2026-02-30.
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
