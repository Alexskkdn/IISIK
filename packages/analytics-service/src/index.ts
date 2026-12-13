import { initSchema } from './db/schema';
import { CampaignStatsRepository } from './repositories/CampaignStatsRepository';

async function main(): Promise<void> {
  await initSchema();
  const rows = await new CampaignStatsRepository().findByPeriod(new Date('2000-01-01'), new Date('2100-01-01'));
  console.log(`[analytics-service] campaign stats in DB: ${rows.length}`);
  process.exit(0);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
