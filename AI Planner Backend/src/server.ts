import mongoose from 'mongoose';
import { app } from './app';
import { env } from './config/env';
import { seedCatalog } from './services/seedCatalog';

async function main() {
  await mongoose.connect(env.MONGODB_URI);
  console.log('MongoDB connected');
  await seedCatalog();
  console.log('Destination and origin catalog seeded');
  const server = app.listen(env.PORT, () => console.log(`API listening on http://localhost:${env.PORT} (AI: ${env.AI_PROVIDER})`));

  const shutdown = () => server.close(() => mongoose.disconnect().then(() => process.exit(0)));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
