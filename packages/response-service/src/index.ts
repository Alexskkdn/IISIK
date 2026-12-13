import { initSchema } from './db/schema';
import { ResponseRepository } from './repositories/ResponseRepository';

async function main(): Promise<void> {
  await initSchema();
  const rows = await new ResponseRepository().findByOfferId(1);
  console.log(`[response-service] responses in DB: ${rows.length}`);
  process.exit(0);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
