// Starts the real API on a random port against an empty test database.
import type { AddressInfo } from 'node:net';

const url = process.env.TEST_DATABASE_URL ?? '';
// The tests wipe the database first, so refuse anything that is not a local test database.
if (!/^postgres(ql)?:\/\/[^/]*@(localhost|127\.0\.0\.1)(:\d+)?\/\w*test\w*$/.test(url)) {
  throw new Error('Set TEST_DATABASE_URL to a local database whose name contains "test"');
}
process.env.DATABASE_URL = url;
process.env.JWT_SECRET = 'only-for-tests';

const { pool, query } = await import('../server/db.js');
const { setupDatabase } = await import('../server/setup.js');
const { default: app } = await import('../server/app.js');

let base = '';
let server: ReturnType<typeof app.listen>;

export async function start() {
  await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
  await setupDatabase();
  await new Promise<void>((done) => {
    server = app.listen(0, () => done());
  });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
}

export async function stop() {
  await new Promise((done) => server.close(done));
  await pool.end();
}

export async function call(method: string, path: string, options: { token?: string; body?: unknown; raw?: string } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.raw ?? (options.body === undefined ? undefined : JSON.stringify(options.body)),
  });
  return { status: res.status, body: await res.json() };
}

export { query };
