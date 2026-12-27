// Vercel runs this file as a serverless function for every /api request.
import app from '../server/app.js';

// Only the public demo starts fresh every day. Previews and other people's copies of this project keep their data.
if (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL === 'threadflow-five.vercel.app') {
  process.env.DEMO_DAILY_RESET = 'on';
}

export default app;
