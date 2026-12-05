// Local development: runs the API and the React app on one port.
import 'dotenv/config';
import { createServer } from 'vite';
import app from './app.js';

const PORT = Number(process.env.PORT ?? 3000);

const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
app.use(vite.middlewares);

app.listen(PORT, () => {
  console.log(`ThreadFlow running at http://localhost:${PORT}`);
});
