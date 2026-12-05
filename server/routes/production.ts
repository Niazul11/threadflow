import { Router } from 'express';
import { randomUUID } from 'crypto';
import { query, queryOne } from '../db.js';
import { allow, AuthRequest } from '../auth.js';
import { ORDER_COLUMNS, OrderRow, withStage } from '../orders.js';
import { isDate, saveProgress } from './orders.js';

// A batch passes quality check when no more than 2.5% of the checked pieces are defective.
export const MAX_DEFECT_RATE = 2.5;

export const productionRouter = Router();

productionRouter.get('/lines', async (_req, res) => {
  res.json(await query('SELECT "lineCode", "name" FROM "ProductionLine" ORDER BY "lineCode"'));
});

productionRouter.get('/output', async (_req, res) => {
  res.json(
    await query(`
      SELECT "id", "date", "lineCode", "poNumber", "totalDailyPcs" AS "producedPcs", "targetPcs", "supervisor"
      FROM "SewingEntry" ORDER BY "date" DESC LIMIT 50`),
  );
});

// Daily output from a sewing line for one order.
productionRouter.post('/output', allow('production'), async (req: AuthRequest, res) => {
  const { date, lineCode } = req.body ?? {};
  const producedPcs = Math.round(Number(req.body?.producedPcs));
  const targetPcs = Math.round(Number(req.body?.targetPcs));

  if (!isDate(String(date))) return res.status(400).json({ error: 'Date is required' });
  if (!(producedPcs > 0) || !(targetPcs > 0)) return res.status(400).json({ error: 'Produced and target pieces must be more than 0' });

  const line = await queryOne('SELECT "lineCode" FROM "ProductionLine" WHERE "lineCode" = $1', [lineCode]);
  if (!line) return res.status(400).json({ error: 'Please choose a production line' });

  const order = await findOrder(req.body?.orderId);
  if (!order) return res.status(400).json({ error: 'Please choose an order' });

  const remaining = order.totalQuantity - order.completedQuantity;
  if (producedPcs > remaining) {
    return res.status(400).json({ error: `Only ${remaining} pieces are left to produce for this order` });
  }

  const efficiency = Math.round((producedPcs / targetPcs) * 1000) / 10;
  await query(
    `INSERT INTO "SewingEntry" ("id", "date", "lineCode", "poNumber", "styleNumber", "hourlyOutputPcs",
       "totalDailyPcs", "targetPcs", "efficiencyPercentage", "supervisor")
     VALUES ($1, $2, $3, $4, $5, 0, $6, $7, $8, $9)`,
    [randomUUID(), date, lineCode, order.poNumber, order.styleNumber, producedPcs, targetPcs, efficiency, req.user!.name],
  );

  const updated = { ...order, completedQuantity: order.completedQuantity + producedPcs };
  await saveProgress(updated);
  res.status(201).json(withStage(updated));
});

productionRouter.get('/quality', async (_req, res) => {
  res.json(
    await query(`
      SELECT "id", "date", "poNumber", "sampleSize" AS "checkedPcs", "totalDefects" AS "defectivePcs", "result", "inspector"
      FROM "QcInspection" ORDER BY "date" DESC LIMIT 50`),
  );
});

// Quality check of finished pieces. Good pieces are added to the QC-passed quantity.
productionRouter.post('/quality', allow('production'), async (req: AuthRequest, res) => {
  const { date } = req.body ?? {};
  const checkedPcs = Math.round(Number(req.body?.checkedPcs));
  const defectivePcs = Math.round(Number(req.body?.defectivePcs));

  if (!isDate(String(date))) return res.status(400).json({ error: 'Date is required' });
  if (!(checkedPcs > 0)) return res.status(400).json({ error: 'Checked pieces must be more than 0' });
  if (!(defectivePcs >= 0) || defectivePcs > checkedPcs) {
    return res.status(400).json({ error: 'Defective pieces must be between 0 and the checked pieces' });
  }

  const order = await findOrder(req.body?.orderId);
  if (!order) return res.status(400).json({ error: 'Please choose an order' });

  const waiting = order.completedQuantity - order.passedQcQuantity;
  if (checkedPcs > waiting) {
    return res.status(400).json({ error: `Only ${waiting} produced pieces are waiting for QC` });
  }

  const defectRate = (defectivePcs / checkedPcs) * 100;
  const result = defectRate <= MAX_DEFECT_RATE ? 'Pass' : 'Fail';
  await query(
    `INSERT INTO "QcInspection" ("id", "date", "poNumber", "lineCode", "inspectionType", "sampleSize", "totalDefects",
       "result", "majorDefects", "minorDefects", "criticalDefects", "inspector")
     VALUES ($1, $2, $3, '', 'Final', $4, $5, $6, 0, 0, 0, $7)`,
    [randomUUID(), date, order.poNumber, checkedPcs, defectivePcs, result, req.user!.name],
  );

  // Only a passed batch counts; its defective pieces go back for repair.
  const updated =
    result === 'Pass' ? { ...order, passedQcQuantity: order.passedQcQuantity + checkedPcs - defectivePcs } : order;
  if (result === 'Pass') await saveProgress(updated);
  res.status(201).json({ result, defectRate: Math.round(defectRate * 10) / 10, order: withStage(updated) });
});

function findOrder(id: unknown) {
  return queryOne<OrderRow>(`SELECT ${ORDER_COLUMNS} FROM "Order" WHERE "id" = $1`, [id]);
}
