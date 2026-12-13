import { initSchema } from './db/schema';
import { ProductRepository } from './repositories/ProductRepository';

async function main(): Promise<void> {
  await initSchema();
  const rows = await new ProductRepository().findAll({});
  console.log(`[product-service] products in DB: ${rows.length}`);
  process.exit(0);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
