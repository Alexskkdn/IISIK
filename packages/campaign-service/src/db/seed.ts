import { initSchema } from './schema';
import { Campaign } from '../models/Campaign';

async function seed(): Promise<void> {
  await initSchema();

  if ((await Campaign.count()) > 0) {
    console.log('[campaign-service] already seeded');
    process.exit(0);
  }

  await Campaign.create({
    segmentId: 1,
    name: 'Весенняя кампания 2026',
    description: 'Продвижение кредитных карт',
    startDate: '2026-03-01',
    endDate: '2026-05-31',
    budget: 50000,
    status: 'active',
    createdBy: 2,
  });

  console.log('[campaign-service] seed done');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
