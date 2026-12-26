import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { factoryDate } from '../server/orders.js';
import { call, query, start, stop } from './client.js';

const tokens: Record<string, string> = {};
const newOrder = {
  poNumber: 'po-test-1', buyerId: 'BUY-001', styleNumber: 'ts-1', styleName: 'Test T-Shirt', colorway: 'Blue',
  orderDate: '2026-12-01', shipDate: '2027-02-01', totalQuantity: 1000, unitPrice: 2.5,
};

before(async () => {
  await start();
  for (const name of ['admin', 'merchandiser', 'supervisor']) {
    const { body } = await call('POST', '/auth/login', { body: { email: `${name}@threadflow.com`, password: 'password123' } });
    tokens[name] = body.token;
  }
});
after(stop);

// Creates an order and moves it to the given quantities.
async function orderWith(poNumber: string, done: { completed?: number; passed?: number }) {
  const { body } = await call('POST', '/orders', { token: tokens.merchandiser, body: { ...newOrder, poNumber } });
  await query('UPDATE "Order" SET "completedQuantity" = $2, "passedQcQuantity" = $3 WHERE "id" = $1', [body.id, done.completed ?? 0, done.passed ?? 0]);
  return body.id as string;
}
const read = async (id: string) => (await call('GET', `/orders/${id}`, { token: tokens.admin })).body;

test('login rejects a wrong password and never returns the password hash', async () => {
  assert.equal((await call('POST', '/auth/login', { body: { email: 'admin@threadflow.com', password: 'wrong' } })).status, 401);
  const { body } = await call('POST', '/auth/login', { body: { email: 'ADMIN@threadflow.com', password: 'password123' } });
  assert.equal(body.user.role, 'admin');
  assert.equal('passwordHash' in body.user, false);
});

test('requests without a valid token are refused', async () => {
  assert.equal((await call('GET', '/orders')).status, 401);
  assert.equal((await call('GET', '/orders', { token: 'made-up' })).status, 401);
});

test('each role can only change its own part', async () => {
  assert.equal((await call('POST', '/orders', { token: tokens.supervisor, body: newOrder })).status, 403);
  assert.equal((await call('POST', '/production/output', { token: tokens.merchandiser, body: {} })).status, 403);
  assert.equal((await call('POST', '/orders/ORD-002/ship', { token: tokens.supervisor, body: { quantity: 1 } })).status, 403);
});

test('a new order is checked, totalled and kept unique', async () => {
  const send = (changes: object) => call('POST', '/orders', { token: tokens.merchandiser, body: { ...newOrder, ...changes } });
  assert.equal((await send({ shipDate: '2026-11-01' })).status, 400);
  assert.equal((await send({ totalQuantity: 0 })).status, 400);
  assert.equal((await send({ buyerId: 'nobody' })).status, 400);
  const created = await send({});
  assert.equal(created.status, 201);
  assert.equal(created.body.poNumber, 'PO-TEST-1');
  assert.equal(created.body.totalAmount, 2500);
  assert.equal(created.body.stage, 'Pending');
  assert.equal((await send({})).status, 400);
});

test('sewing output is added and cannot pass the ordered quantity', async () => {
  const orderId = await orderWith('PO-SEW', { completed: 900 });
  const send = (producedPcs: number) =>
    call('POST', '/production/output', { token: tokens.supervisor, body: { orderId, producedPcs, targetPcs: 200, date: '2026-12-10', lineCode: 'LINE-A1' } });
  assert.equal((await send(101)).status, 400);
  assert.equal((await send(100)).body.completedQuantity, 1000);
  const saved = await read(orderId);
  assert.equal(saved.production.length, 1); // the refused entry left nothing behind
});

test('a batch passes quality check only up to 2.5% defects', async () => {
  const orderId = await orderWith('PO-QC', { completed: 1000 });
  const send = (checkedPcs: number, defectivePcs: number) =>
    call('POST', '/production/quality', { token: tokens.supervisor, body: { orderId, checkedPcs, defectivePcs, date: '2026-12-10' } });
  const failed = await send(200, 6);
  assert.deepEqual([failed.body.result, failed.body.order.passedQcQuantity], ['Fail', 0]);
  const passed = await send(200, 5);
  assert.deepEqual([passed.body.result, passed.body.order.passedQcQuantity], ['Pass', 195]);
  assert.equal((await send(806, 0)).status, 400);
});

test('only pieces that passed quality check can be shipped', async () => {
  const id = await orderWith('PO-SHIP', { completed: 1000, passed: 400 });
  const send = (quantity: number) => call('POST', `/orders/${id}/ship`, { token: tokens.merchandiser, body: { quantity } });
  assert.equal((await send(401)).status, 400);
  assert.equal((await send(-5)).status, 400);
  assert.equal((await send(400)).body.stage, 'Partly shipped');
  assert.equal((await call('POST', '/orders/none/ship', { token: tokens.merchandiser, body: { quantity: 1 } })).status, 404);
});

test('shipments sent at the same moment cannot ship more than is ready', async () => {
  const id = await orderWith('PO-RACE', { completed: 1000, passed: 500 });
  const results = await Promise.all(
    Array.from({ length: 10 }, () => call('POST', `/orders/${id}/ship`, { token: tokens.merchandiser, body: { quantity: 100 } })),
  );
  assert.equal(results.filter((r) => r.status === 200).length, 5);
  assert.equal((await read(id)).shippedQuantity, 500);
});

test('sewing entries saved at the same moment are all counted', async () => {
  const orderId = await orderWith('PO-RACE-2', {});
  await Promise.all(
    Array.from({ length: 8 }, () =>
      call('POST', '/production/output', { token: tokens.supervisor, body: { orderId, producedPcs: 50, targetPcs: 60, date: '2026-12-11', lineCode: 'LINE-A1' } }),
    ),
  );
  assert.equal((await read(orderId)).completedQuantity, 400);
});

test('broken JSON is the sender\'s mistake, not a server error', async () => {
  const { status } = await call('POST', '/auth/login', { raw: '{"email":' });
  assert.equal(status, 400);
});

test('a date that does not exist and a huge quantity are refused', async () => {
  const send = (changes: object) => call('POST', '/orders', { token: tokens.merchandiser, body: { ...newOrder, poNumber: 'PO-BAD', ...changes } });
  assert.equal((await send({ shipDate: '2027-02-30' })).status, 400);
  assert.equal((await send({ totalQuantity: 9_000_000_000 })).status, 400);
});

test('the same PO number or buyer code saved twice at once is kept only once', async () => {
  const orders = await Promise.all([1, 2, 3].map(() => call('POST', '/orders', { token: tokens.merchandiser, body: { ...newOrder, poNumber: 'PO-TWIN' } })));
  assert.deepEqual(orders.map((r) => r.status).sort(), [201, 400, 400]);
  const buyer = { name: 'Twin', code: 'TWIN', country: 'Japan' };
  const buyers = await Promise.all([1, 2, 3].map(() => call('POST', '/buyers', { token: tokens.merchandiser, body: buyer })));
  assert.deepEqual(buyers.map((r) => r.status).sort(), [201, 400, 400]);
});

test('renaming a buyer also renames them on their orders', async () => {
  const id = await orderWith('PO-RENAME', {});
  const buyer = { name: 'Nordic New', code: 'NORDIC-SE', country: 'Sweden' };
  assert.equal((await call('PUT', '/buyers/BUY-001', { token: tokens.merchandiser, body: buyer })).status, 200);
  assert.equal((await read(id)).buyerName, 'Nordic New');
});

test('after 10 wrong passwords even the right one has to wait', async () => {
  const login = (password: string) => call('POST', '/auth/login', { body: { email: 'supervisor@threadflow.com', password } });
  for (let i = 0; i < 10; i++) assert.equal((await login('wrong')).status, 401);
  assert.equal((await login('password123')).status, 429);
});

test('an order that is sewn too slowly is shown as at risk everywhere', async () => {
  const day = (offset: number) => factoryDate(new Date(Date.now() + offset * 86_400_000));
  const [buyer] = await query('SELECT "id" FROM "Buyer" LIMIT 1');
  const created = await call('POST', '/orders', {
    token: tokens.merchandiser,
    body: { poNumber: 'PO-SLOW', buyerId: buyer.id, styleNumber: 'TS-1', styleName: 'Test T-Shirt', totalQuantity: 1000, unitPrice: 2, orderDate: day(0), shipDate: day(10) },
  });
  const id = created.body.id;
  const sew = (producedPcs: number) =>
    call('POST', '/production/output', { token: tokens.supervisor, body: { orderId: id, producedPcs, targetPcs: 200, date: day(0), lineCode: 'LINE-A1' } });
  const inList = async () => (await call('GET', '/orders', { token: tokens.admin })).body.find((o: { id: string }) => o.id === id).atRisk;

  assert.equal(await inList(), false); // nothing sewn yet, so there is no pace
  await sew(10);
  assert.equal(await inList(), true);
  assert.equal((await read(id)).forecast.finishDate, day(99));
  const dashboard = await call('GET', '/dashboard', { token: tokens.admin });
  assert.ok(dashboard.body.riskyOrders.some((o: { id: string }) => o.id === id));

  await sew(190); // 200 a day finishes the other 800 in four days
  assert.equal(await inList(), false);
});
