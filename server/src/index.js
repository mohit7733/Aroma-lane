import app from './app.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';
import { seedIfEmpty } from './seed.js';

async function start() {
  await connectDb();
  await seedIfEmpty();
  app.listen(env.port, () => {
    console.log(`[api] AROMA LANE listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
