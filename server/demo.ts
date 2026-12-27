// The demo factory. Every date is counted from today, so the demo always looks like a normal working day.
import { describe, type ActivityKind } from './activity.js';
import { transaction, type Query } from './db.js';
import { factoryDate, stageOf } from './orders.js';

// Raise this when the demo data itself changes, so a running demo does not wait for the next day.
const VERSION = 2;

const DAY = 86_400_000;
export const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
const isFriday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay() === 5; // the weekly holiday

const BUYERS = [
  ['BUY-001', 'Nordic Trend AB', 'NORDIC-SE', 'Sweden', 'sourcing@nordictrend.example', '+46 8 123 4567', 'Stockholm, Sweden'],
  ['BUY-002', 'Urban Aura Fashion Ltd', 'URBAN-UK', 'United Kingdom', 'orders@urbanaura.example', '+44 20 7946 0101', 'London, United Kingdom'],
  ['BUY-003', 'Meridian Apparel Group', 'MERID-US', 'United States', 'buying@meridianapparel.example', '+1 212 555 0144', 'New York, United States'],
  ['BUY-004', 'BlueLeaf Kids Wear', 'BLUE-DE', 'Germany', 'einkauf@blueleafkids.example', '+49 30 555 0101', 'Berlin, Germany'],
  ['BUY-005', 'Maple Outfitters', 'MAPLE-CA', 'Canada', 'buying@mapleoutfitters.example', '+1 416 555 0144', 'Toronto, Canada'],
] as const;

const LINES = [
  ['LINE-01', 'LINE-A1', 'Line A1 (T-Shirts)', 'Kabir Hossain', 48, 1200],
  ['LINE-02', 'LINE-A2', 'Line A2 (Hoodies)', 'Shahana Begum', 52, 480],
  ['LINE-03', 'LINE-B1', 'Line B1 (Polo Shirts)', 'Mizanur Rahman', 44, 850],
  ['LINE-04', 'LINE-B2', 'Line B2 (Woven Pants)', 'Rokeya Khatun', 46, 400],
  ['LINE-05', 'LINE-C1', 'Line C1 (Kids Wear)', 'Jahangir Alam', 38, 520],
] as const;

interface Plan {
  buyer: number; // position in BUYERS
  line: number; // position in LINES
  style: [number: string, name: string, colour: string];
  price: number;
  quantity: number;
  ordered: number; // days from today, minus means in the past
  ships: number;
  sewing?: { from: number; perDay: number };
  shipped?: [day: number, pieces: number][];
}

// One order for each situation the app can show.
const PLANS: Plan[] = [
  { buyer: 0, line: 0, style: ['NT-TS-101', 'Organic Cotton Crewneck Tee', 'Navy'], price: 3.92, quantity: 24000, ordered: -75, ships: -9, sewing: { from: -50, perDay: 1150 }, shipped: [[-17, 14000], [-9, 10000]] },
  { buyer: 3, line: 4, style: ['BL-RP-040', 'Printed Kids Romper', 'Mint'], price: 4.35, quantity: 9000, ordered: -62, ships: -4, sewing: { from: -38, perDay: 490 }, shipped: [[-4, 9000]] },
  { buyer: 2, line: 2, style: ['MA-PL-220', 'Pique Polo Shirt', 'White'], price: 6.15, quantity: 18000, ordered: -58, ships: 6, sewing: { from: -32, perDay: 830 }, shipped: [[-11, 11000]] },
  { buyer: 4, line: 3, style: ['MO-CH-075', 'Stretch Chino Pants', 'Khaki'], price: 9.8, quantity: 7500, ordered: -47, ships: -2, sewing: { from: -21, perDay: 370 } }, // late
  { buyer: 1, line: 1, style: ['UA-HD-310', 'Brushed Fleece Pullover Hoodie', 'Charcoal'], price: 11.4, quantity: 12000, ordered: -45, ships: 9, sewing: { from: -20, perDay: 430 } }, // at risk
  { buyer: 0, line: 0, style: ['NT-LS-118', 'Long Sleeve Tee', 'Off White'], price: 4.6, quantity: 20000, ordered: -38, ships: 16, sewing: { from: -14, perDay: 1180 } },
  { buyer: 3, line: 4, style: ['BL-SW-052', 'Kids Sweatshirt', 'Sunflower'], price: 5.7, quantity: 10000, ordered: -30, ships: 24, sewing: { from: -11, perDay: 480 } },
  { buyer: 2, line: 2, style: ['MA-RG-231', 'Striped Rugby Shirt', 'Green / White'], price: 8.25, quantity: 14000, ordered: -12, ships: 36 },
  { buyer: 4, line: 1, style: ['MO-ZH-090', 'Zip Hoodie', 'Black'], price: 12.6, quantity: 8000, ordered: -6, ships: 47 },
  { buyer: 1, line: 0, style: ['UA-TK-064', 'Ribbed Tank Top', 'Sand'], price: 2.85, quantity: 16000, ordered: -2, ships: 58 },
];

// Looks random, but gives the same number for the same input.
const wave = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

export function demoData(today: string) {
  const sewing: Record<string, unknown>[] = [];
  const quality: Record<string, unknown>[] = [];
  const activity: Record<string, unknown>[] = [];

  const orders = PLANS.map((plan, i) => {
    const [buyerId, buyerName] = BUYERS[plan.buyer];
    const [, lineCode, , manager, , targetPcs] = LINES[plan.line];
    const [styleNumber, styleName, colorway] = plan.style;
    const orderDate = addDays(today, plan.ordered);
    const poNumber = `PO-${orderDate.slice(0, 4)}-${1041 + i}`;
    const shipments = plan.shipped ?? [];
    let sewn = 0;
    let passed = 0;

    // Factory time is six hours ahead of UTC. The minutes differ per order, so the times do not all look the same.
    const log = (kind: ActivityKind, date: string, hour: string, person: string, text: string) =>
      activity.push({ id: `ACT-${activity.length + 1}`, at: `${date}T${hour}:${12 + i * 4}:00+06:00`, kind, poNumber, person, text });
    log('created', orderDate, '11', 'Farhana Akter', describe.created(plan.quantity));

    const inspect = (date: string, defectRate: number) => {
      const sampleSize = sewn - passed;
      if (sampleSize === 0) return;
      const totalDefects = Math.round(sampleSize * defectRate);
      const result = totalDefects / sampleSize <= 0.025 ? 'Pass' : 'Fail';
      const inspector = i % 2 ? 'Nusrat Jahan' : 'Kabir Hossain';
      log('checked', date, '18', inspector, describe.checked(sampleSize, totalDefects, result));
      quality.push({
        id: `QC-${i + 1}-${quality.length + 1}`, date, poNumber, lineCode: '', inspectionType: 'Final', sampleSize, totalDefects, result,
        majorDefects: 0, minorDefects: 0, criticalDefects: 0, inspector,
      });
      if (result === 'Pass') passed += sampleSize - totalDefects;
    };

    if (plan.sewing) {
      let workday = 0;
      for (let day = plan.sewing.from; day < 0 && passed < plan.quantity; day++) {
        const date = addDays(today, day);
        if (isFriday(date)) continue;
        workday++;
        if (sewn === plan.quantity) {
          inspect(date, 0); // the last repaired pieces
          continue;
        }
        const pieces = Math.min(plan.quantity - sewn, Math.round((plan.sewing.perDay * (0.88 + 0.2 * wave(i * 100 + workday))) / 10) * 10);
        sewn += pieces;
        log('sewn', date, '17', manager, describe.sewn(pieces, lineCode));
        sewing.push({
          id: `SEW-${i + 1}-${workday}`, date, lineCode, poNumber, styleNumber, hourlyOutputPcs: 0, totalDailyPcs: pieces, targetPcs,
          efficiencyPercentage: Math.round((pieces / targetPcs) * 1000) / 10, supervisor: manager,
        });
        // Checked every third day. Now and then a batch fails and is checked again after the repair.
        if (workday % 3 === 0) inspect(date, workday % 12 === 9 ? 0.034 : 0.006 + 0.012 * wave(i * 10 + workday));
      }
    }

    for (const [day, pieces] of shipments) log('shipped', addDays(today, day), '10', 'Farhana Akter', describe.shipped(pieces));

    const order = {
      id: `ORD-${String(i + 1).padStart(3, '0')}`, poNumber, buyerId, buyerName, styleId: styleNumber, styleNumber, styleName, colorway, orderDate,
      shipDate: addDays(today, plan.ships), totalQuantity: plan.quantity, completedQuantity: sewn, passedQcQuantity: passed, shippedQuantity: shipments.reduce((total, [, pieces]) => total + pieces, 0),
      unitPrice: plan.price, currency: 'USD', totalAmount: Math.round(plan.quantity * plan.price * 100) / 100,
    };
    return { ...order, status: stageOf(order) };
  });

  return {
    Buyer: BUYERS.map(([id, name, code, country, contactEmail, contactPhone, address]) => ({ id, name, code, country, contactEmail, contactPhone, address })),
    ProductionLine: LINES.map(([id, lineCode, name, lineManager, numberOfOperators, targetEfficiencyPcs]) => ({
      id, lineCode, name, lineManager, numberOfOperators, targetEfficiencyPcs, actualEfficiencyPcs: 0, lineEfficiencyPercentage: 0,
    })),
    Order: orders,
    SewingEntry: sewing,
    QcInspection: quality,
    Activity: activity,
  };
}

export async function replaceDemoData(q: Query, today: string) {
  const tables = Object.entries(demoData(today));
  for (const [table] of [...tables].reverse()) await q(`DELETE FROM "${table}"`);
  for (const [table, rows] of tables) {
    const columns = Object.keys(rows[0]).map((name) => `"${name}"`).join(', ');
    await q(`INSERT INTO "${table}" (${columns}) SELECT ${columns} FROM json_populate_recordset(NULL::"${table}", $1)`, [JSON.stringify(rows)]);
  }
  await q('INSERT INTO "DemoState" ("id", "day") VALUES (1, $1) ON CONFLICT ("id") DO UPDATE SET "day" = $1', [`${today} v${VERSION}`]);
}

// The first reset keeps a copy of what was there, and stops if deleting would also empty a table it does not know.
async function protectOldData(q: Query) {
  const tables = Object.keys(demoData(factoryDate()));
  const linked = await q<{ name: string }>(
    `SELECT conrelid::regclass::text AS "name" FROM pg_constraint
     WHERE contype = 'f' AND confdeltype = 'c' AND confrelid = ANY($1::regclass[]) AND NOT conrelid = ANY($1::regclass[])`,
    [tables.map((t) => `"${t}"`)],
  );
  if (linked.length > 0) throw new Error(`These tables would lose rows too: ${linked.map((t) => t.name).join(', ')}`);
  for (const table of tables) await q(`CREATE TABLE IF NOT EXISTS "${table}_before_demo" AS TABLE "${table}"`);
}

// On the public demo anyone can change anything, so the first visit of each day starts with fresh data.
// Runs only where DEMO_DAILY_RESET is "on". User accounts are never touched.
let freshFor = '';
export async function refreshDemo(today = factoryDate()) {
  if (process.env.DEMO_DAILY_RESET !== 'on' || freshFor === today) return;
  await transaction(async (q) => {
    await q('SELECT pg_advisory_xact_lock(1041)'); // two servers may wake up at the same moment
    const [state] = await q<{ day: string }>('SELECT "day" FROM "DemoState"');
    if (!state) await protectOldData(q);
    if (state?.day !== `${today} v${VERSION}`) await replaceDemoData(q, today);
  });
  freshFor = today;
}
