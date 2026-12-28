import { Router } from 'express';
import { randomUUID } from 'crypto';
import { query, queryOne, transaction } from '../db.js';
import { allow } from '../auth.js';

export const buyersRouter = Router();

buyersRouter.get('/', allow('merchandiser'), async (_req, res) => {
  const buyers = await query(`
    SELECT b."id", b."name", b."code", b."country", b."contactEmail", b."contactPhone", b."address",
           COUNT(o."id")::int AS "orderCount"
    FROM "Buyer" b
    LEFT JOIN "Order" o ON o."buyerId" = b."id"
    GROUP BY b."id"
    ORDER BY b."name"`);
  res.json(buyers);
});

buyersRouter.post('/', allow('merchandiser'), async (req, res) => {
  const b = readBuyer(req.body);
  if (typeof b === 'string') return res.status(400).json({ error: b });

  const taken = await queryOne('SELECT 1 FROM "Buyer" WHERE UPPER("code") = $1', [b.code]);
  if (taken) return res.status(400).json({ error: 'A buyer with this code already exists' });

  const [buyer] = await query(
    `INSERT INTO "Buyer" ("id", "name", "code", "country", "contactEmail", "contactPhone", "address")
     VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT ("code") DO NOTHING RETURNING *`,
    [randomUUID(), b.name, b.code, b.country, b.contactEmail, b.contactPhone, b.address],
  );
  if (!buyer) return res.status(400).json({ error: 'A buyer with this code already exists' });
  res.status(201).json(buyer);
});

buyersRouter.put('/:id', allow('merchandiser'), async (req, res) => {
  const b = readBuyer(req.body);
  if (typeof b === 'string') return res.status(400).json({ error: b });

  // The buyer's name is also stored on their orders, so both are changed together or not at all.
  const buyer = await transaction(async (q) => {
    const [saved] = await q(
      `UPDATE "Buyer" SET "name" = $2, "country" = $3, "contactEmail" = $4, "contactPhone" = $5, "address" = $6
       WHERE "id" = $1 RETURNING *`,
      [req.params.id, b.name, b.country, b.contactEmail, b.contactPhone, b.address],
    );
    if (saved) await q('UPDATE "Order" SET "buyerName" = $2 WHERE "buyerId" = $1', [saved.id, saved.name]);
    return saved;
  });
  if (!buyer) return res.status(404).json({ error: 'Buyer not found' });
  res.json(buyer);
});

// Returns the cleaned buyer fields, or an error message.
function readBuyer(body: Record<string, unknown> | undefined) {
  const b = {
    name: String(body?.name ?? '').trim(),
    code: String(body?.code ?? '').trim().toUpperCase(),
    country: String(body?.country ?? '').trim(),
    contactEmail: String(body?.contactEmail ?? '').trim(),
    contactPhone: String(body?.contactPhone ?? '').trim(),
    address: String(body?.address ?? '').trim(),
  };
  if (!b.name || !b.code || !b.country) return 'Name, code and country are required';
  if (b.contactEmail && !/^\S+@\S+\.\S+$/.test(b.contactEmail)) return 'Email address is not valid';
  return b;
}
