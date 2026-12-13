import { initSchema } from './db/schema';
import { CampaignRepository } from './repositories/CampaignRepository';

async function main(): Promise<void> {
  await initSchema();
  const rows = await new CampaignRepository().findAll({});
  console.log(`[campaign-service] campaigns in DB: ${rows.length}`);
  process.exit(0);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
