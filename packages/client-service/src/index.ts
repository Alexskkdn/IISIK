import { initSchema } from './db/schema';
import { ClientRepository } from './repositories/ClientRepository';

async function main(): Promise<void> {
  await initSchema();
  const clients = await new ClientRepository().findAll({});
  console.log(`[client-service] clients in DB: ${clients.length}`);
  process.exit(0);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
