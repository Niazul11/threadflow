// Creates the tables (if they do not exist yet) and adds demo data to an empty database.
// Run with: npm run db:setup
import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import { pool, query, queryOne } from './db.js';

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
`;

async function addDemoData() {
  const hasUsers = await queryOne('SELECT 1 FROM "User" LIMIT 1');
  if (hasUsers) {
    console.log('Database already has data, demo data skipped.');
    return;
  }

  const hash = await bcrypt.hash('password123', 10);
  const users = [
    ['USR-001', 'admin@threadflow.com', 'Tareq Rahman', 'super_admin'],
    ['USR-002', 'merchandiser@threadflow.com', 'Farhana Akter', 'merchandiser'],
    ['USR-004', 'supervisor@threadflow.com', 'Kabir Hossain', 'line_supervisor'],
  ];
  for (const [id, email, name, role] of users) {
    await query('INSERT INTO "User" ("id", "email", "passwordHash", "name", "role") VALUES ($1, $2, $3, $4, $5)', [id, email, hash, name, role]);
  }

  const buyers = [
    ['BUY-001', 'Nordic Trend AB', 'NORDIC-SE', 'Sweden', 'sourcing@nordictrend.se', '+46 8 123 4567', 'Stockholm, Sweden'],
    ['BUY-002', 'Urban Basics GmbH', 'URBAN-DE', 'Germany', 'orders@urbanbasics.de', '+49 30 555 0101', 'Berlin, Germany'],
    ['BUY-003', 'Maple Outfitters', 'MAPLE-CA', 'Canada', 'buying@mapleoutfitters.ca', '+1 416 555 0144', 'Toronto, Canada'],
  ];
  for (const b of buyers) {
    await query('INSERT INTO "Buyer" ("id", "name", "code", "country", "contactEmail", "contactPhone", "address") VALUES ($1, $2, $3, $4, $5, $6, $7)', b);
  }

  const lines = [
    ['LINE-01', 'LINE-A1', 'Line A1 (Knit T-Shirts)', 'Kabir Hossain', 48, 1200],
    ['LINE-02', 'LINE-A2', 'Line A2 (Polo Shirts)', 'Mizanur Rahman', 42, 900],
    ['LINE-03', 'LINE-B1', 'Line B1 (Hoodies)', 'Shahana Begum', 52, 700],
  ];
  for (const [id, code, name, manager, operators, target] of lines) {
    await query(
      `INSERT INTO "ProductionLine" ("id", "lineCode", "name", "lineManager", "numberOfOperators", "targetEfficiencyPcs",
         "actualEfficiencyPcs", "lineEfficiencyPercentage") VALUES ($1, $2, $3, $4, $5, $6, 0, 0)`,
      [id, code, name, manager, operators, target],
    );
  }

  const orders = [
    ['ORD-001', 'PO-2026-8801', 'BUY-001', 'Nordic Trend AB', 'NT-TS-101', 'Basic Crew Neck T-Shirt', 'Navy / Grey', '2026-07-01', '2026-08-25', 25000, 25000, 25000, 25000, 3.92],
    ['ORD-002', 'PO-2026-8802', 'BUY-002', 'Urban Basics GmbH', 'UB-PL-220', 'Pique Polo Shirt', 'White', '2026-09-10', '2026-12-20', 12000, 7400, 5200, 0, 6.15],
    ['ORD-003', 'PO-2026-8803', 'BUY-003', 'Maple Outfitters', 'MO-HD-310', 'Fleece Hoodie', 'Black', '2026-11-05', '2027-01-30', 8000, 0, 0, 0, 11.4],
  ] as const;
  for (const [id, po, buyerId, buyerName, styleNo, styleName, color, orderDate, shipDate, qty, done, qc, shipped, price] of orders) {
    await query(
      `INSERT INTO "Order" ("id", "poNumber", "buyerId", "buyerName", "styleId", "styleNumber", "styleName", "colorway",
         "orderDate", "shipDate", "totalQuantity", "completedQuantity", "passedQcQuantity", "shippedQuantity",
         "unitPrice", "totalAmount") VALUES ($1, $2, $3, $4, $5, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [id, po, buyerId, buyerName, styleNo, styleName, color, orderDate, shipDate, qty, done, qc, shipped, price, Math.round(qty * price * 100) / 100],
    );
  }

  await query(
    `INSERT INTO "SewingEntry" ("id", "date", "lineCode", "poNumber", "styleNumber", "hourlyOutputPcs", "totalDailyPcs",
       "targetPcs", "efficiencyPercentage", "supervisor")
     VALUES ('SEW-001', '2026-11-28', 'LINE-A2', 'PO-2026-8802', 'UB-PL-220', 0, 820, 900, 91.1, 'Kabir Hossain')`,
  );
  await query(
    `INSERT INTO "QcInspection" ("id", "date", "poNumber", "lineCode", "inspectionType", "sampleSize", "totalDefects",
       "result", "majorDefects", "minorDefects", "criticalDefects", "inspector")
     VALUES ('QC-001', '2026-11-29', 'PO-2026-8802', '', 'Final', 800, 12, 'Pass', 0, 0, 0, 'Kabir Hossain')`,
  );
  console.log('Demo data added. Sign in with admin@threadflow.com / password123');
}

export async function setupDatabase() {
  await pool.query(TABLES);
  await addDemoData();
}

// Allow running this file directly: npm run db:setup
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await setupDatabase();
  await pool.end();
}
