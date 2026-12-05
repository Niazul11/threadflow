import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.warn('DATABASE_URL is not set.');
}

const isLocal = !connectionString || /localhost|127\.0\.0\.1/.test(connectionString);

// One small pool per server instance. Hosted databases need SSL.
export const pool = new pg.Pool({
  connectionString,
  max: 3,
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

// A dropped idle connection should not crash the server.
pool.on('error', (err) => console.error('Database connection error:', err.message));

export async function query<T = any>(sql: string, params: unknown[] = []): Promise<T[]> {
  const result = await pool.query(sql, params);
  return result.rows as T[];
}

export async function queryOne<T = any>(sql: string, params: unknown[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}
