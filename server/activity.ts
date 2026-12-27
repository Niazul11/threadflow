// The history of an order: who did what, and when. A line is only ever added, never changed or removed.
import { randomUUID } from 'crypto';
import { Query, query } from './db.js';

export type ActivityKind = 'created' | 'sewn' | 'checked' | 'shipped';

export interface Activity {
  id: string;
  at: string;
  kind: ActivityKind;
  poNumber: string;
  person: string;
  text: string;
}

const pieces = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'piece' : 'pieces'}`;

export const describe = {
  created: (quantity: number) => `Created the order for ${pieces(quantity)}`,
  sewn: (quantity: number, lineCode: string) => `Recorded ${pieces(quantity)} sewn on ${lineCode}`,
  checked: (quantity: number, defects: number, result: string) =>
    `Checked ${pieces(quantity)}, ${defects.toLocaleString('en-US')} defective, ${result === 'Pass' ? 'passed' : 'failed'}`,
  shipped: (quantity: number) => `Shipped ${pieces(quantity)}`,
};

// Takes the query function of a transaction, so a change and its history line are saved together or not at all.
export async function logActivity(q: Query, kind: ActivityKind, poNumber: string, person: string, text: string) {
  await q('INSERT INTO "Activity" ("id", "kind", "poNumber", "person", "text") VALUES ($1, $2, $3, $4, $5)', [randomUUID(), kind, poNumber, person, text]);
}

export const orderActivity = (poNumber: string) =>
  query<Activity>('SELECT "id", "at", "kind", "poNumber", "person", "text" FROM "Activity" WHERE "poNumber" = $1 ORDER BY "at" DESC', [poNumber]);

export const latestActivity = (count: number) =>
  query<Activity & { orderId: string }>(
    `SELECT a."id", a."at", a."kind", a."poNumber", a."person", a."text", o."id" AS "orderId"
     FROM "Activity" a JOIN "Order" o ON o."poNumber" = a."poNumber" ORDER BY a."at" DESC LIMIT $1`,
    [count],
  );
