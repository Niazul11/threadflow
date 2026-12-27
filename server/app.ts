import express, { NextFunction, Request, Response } from 'express';
import { query } from './db.js';
import { refreshDemo } from './demo.js';
import { RequestError } from './errors.js';
import { ensureDatabase } from './setup.js';
import { authRouter, requireLogin } from './auth.js';
import { buyersRouter } from './routes/buyers.js';
import { ordersRouter } from './routes/orders.js';
import { productionRouter } from './routes/production.js';
import { dashboardRouter } from './routes/dashboard.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // one proxy (Vercel) sits in front, so req.ip is the visitor's address
app.use(express.json());

// Make sure the tables exist, and the demo data is from today, before any API request runs.
app.use('/api', async (_req, _res, next) => {
  await ensureDatabase();
  await refreshDemo().catch((err) => console.error('The demo data was not renewed:', err)); // the old data still works
  next();
});

// Quick check that the server and database are up.
app.get('/api/health', async (_req, res) => {
  await query('SELECT 1');
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);

// Everything below needs a signed-in user.
app.use('/api', requireLogin);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/buyers', buyersRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/production', productionRouter);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// Unexpected errors: log them and send a short message.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof RequestError) return res.status(err.status).json({ error: err.message });
  // The request itself was wrong (for example broken JSON), so this is not a server error.
  const status = (err as { status?: number }).status;
  if (status && status >= 400 && status < 500) return res.status(status).json({ error: 'The request could not be read' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

export default app;
