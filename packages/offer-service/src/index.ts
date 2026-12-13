import { initSchema } from './db/schema';
import { OfferRepository } from './repositories/OfferRepository';

async function main(): Promise<void> {
  await initSchema();
  const rows = await new OfferRepository().findAll({});
  console.log(`[offer-service] offers in DB: ${rows.length}`);
  process.exit(0);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
