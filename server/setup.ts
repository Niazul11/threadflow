// Creates the tables (if they do not exist yet) and adds demo data to an empty database.
// Run with: npm run db:setup
import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import { pool, query, queryOne, transaction } from './db.js';
import { replaceDemoData } from './demo.js';
import { factoryDate } from './orders.js';

const TABLES = `
CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "passwordHash" TEXT NOT NULL, "name" TEXT NOT NULL,
  "role" TEXT NOT NULL, "buyerId" TEXT, "department" TEXT, "avatar" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE IF NOT EXISTS "Buyer" (
  "id" TEXT PRIMARY KEY, "name" TEXT NOT NULL, "code" TEXT NOT NULL UNIQUE, "country" TEXT NOT NULL,
  "contactEmail" TEXT NOT NULL DEFAULT '', "contactPhone" TEXT NOT NULL DEFAULT '', "address" TEXT NOT NULL DEFAULT '',
  "activeOrdersCount" INTEGER NOT NULL DEFAULT 0, "rating" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE IF NOT EXISTS "Order" (
  "id" TEXT PRIMARY KEY, "poNumber" TEXT NOT NULL UNIQUE, "buyerId" TEXT NOT NULL, "buyerName" TEXT NOT NULL,
  "styleId" TEXT NOT NULL, "styleName" TEXT NOT NULL, "styleNumber" TEXT NOT NULL, "colorway" TEXT NOT NULL,
  "orderDate" TEXT NOT NULL, "shipDate" TEXT NOT NULL, "totalQuantity" INTEGER NOT NULL,
  "completedQuantity" INTEGER NOT NULL DEFAULT 0, "passedQcQuantity" INTEGER NOT NULL DEFAULT 0,
  "shippedQuantity" INTEGER NOT NULL DEFAULT 0, "unitPrice" DOUBLE PRECISION NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'USD', "totalAmount" DOUBLE PRECISION NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'Pending', "delayRisk" TEXT NOT NULL DEFAULT 'Low',
  "delayDaysEstimate" INTEGER NOT NULL DEFAULT 0, "portOfLoading" TEXT NOT NULL DEFAULT 'Chattogram Sea Port',
  "destinationPort" TEXT NOT NULL DEFAULT '', "allocatedLineId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE IF NOT EXISTS "ProductionLine" (
  "id" TEXT PRIMARY KEY, "lineCode" TEXT NOT NULL UNIQUE, "name" TEXT NOT NULL, "lineManager" TEXT NOT NULL,
  "numberOfOperators" INTEGER NOT NULL, "targetEfficiencyPcs" INTEGER NOT NULL, "actualEfficiencyPcs" INTEGER NOT NULL,
  "lineEfficiencyPercentage" DOUBLE PRECISION NOT NULL, "status" TEXT NOT NULL DEFAULT 'Active');

CREATE TABLE IF NOT EXISTS "SewingEntry" (
  "id" TEXT PRIMARY KEY, "date" TEXT NOT NULL, "lineCode" TEXT NOT NULL, "poNumber" TEXT NOT NULL,
  "styleNumber" TEXT NOT NULL, "hourlyOutputPcs" INTEGER NOT NULL, "totalDailyPcs" INTEGER NOT NULL,
  "targetPcs" INTEGER NOT NULL, "efficiencyPercentage" DOUBLE PRECISION NOT NULL, "supervisor" TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS "QcInspection" (
  "id" TEXT PRIMARY KEY, "date" TEXT NOT NULL, "poNumber" TEXT NOT NULL, "lineCode" TEXT NOT NULL,
  "inspectionType" TEXT NOT NULL, "sampleSize" INTEGER NOT NULL, "totalDefects" INTEGER NOT NULL,
  "result" TEXT NOT NULL, "majorDefects" INTEGER NOT NULL, "minorDefects" INTEGER NOT NULL,
  "criticalDefects" INTEGER NOT NULL, "inspector" TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS "Activity" (
  "id" TEXT PRIMARY KEY, "at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, "kind" TEXT NOT NULL,
  "poNumber" TEXT NOT NULL, "person" TEXT NOT NULL, "text" TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS "Activity_order" ON "Activity" ("poNumber", "at");

-- The day the demo data was made for, see demo.ts
CREATE TABLE IF NOT EXISTS "DemoState" ("id" INTEGER PRIMARY KEY, "day" TEXT NOT NULL);
`;

async function addDemoData() {
  const hasUsers = await queryOne('SELECT 1 FROM "User" LIMIT 1');
  if (hasUsers) return;

  const hash = await bcrypt.hash('password123', 10);
  const users = [
    ['USR-001', 'admin@threadflow.com', 'Tareq Rahman', 'super_admin'],
    ['USR-002', 'merchandiser@threadflow.com', 'Farhana Akter', 'merchandiser'],
    ['USR-004', 'supervisor@threadflow.com', 'Kabir Hossain', 'line_supervisor'],
  ];
  for (const [id, email, name, role] of users) {
    await query('INSERT INTO "User" ("id", "email", "passwordHash", "name", "role") VALUES ($1, $2, $3, $4, $5)', [id, email, hash, name, role]);
  }

  await transaction((q) => replaceDemoData(q, factoryDate()));
  console.log('Demo data added. Sign in with admin@threadflow.com / password123');
}

export async function setupDatabase() {
  await pool.query(TABLES);
  await addDemoData();
}

// Runs the setup once per server start. A failed attempt is repeated by the next request.
let ready: Promise<void> | undefined;
export function ensureDatabase() {
  ready ??= setupDatabase().catch((err) => {
    ready = undefined;
    throw err;
  });
  return ready;
}

// Allow running this file directly: npm run db:setup
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await setupDatabase();
  await pool.end();
}
