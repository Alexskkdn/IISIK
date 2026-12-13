import { initSchema } from './db/schema';

async function main(): Promise<void> {
  await initSchema();
  console.log('[auth-service] schema initialized');
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
