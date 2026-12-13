import { initSchema } from './schema';
import { CampaignStats } from '../models/CampaignStats';
import { ProductStats } from '../models/ProductStats';

async function seed(): Promise<void> {
  await initSchema();

  if ((await CampaignStats.count()) > 0) {
    console.log('[analytics-service] already seeded');
    process.exit(0);
  }

  await CampaignStats.create({
    campaignId: 1,
    totalOffers: 1500,
    totalResponses: 450,
    acceptedCount: 320,
    rejectedCount: 130,
    conversionRate: 0.2133,
    roi: 2.45,
    calculatedAt: new Date('2026-01-17T00:00:00Z'),
  });

  await ProductStats.create({
    productId: 1,
    totalOffers: 800,
    acceptedCount: 190,
    conversionRate: 0.2375,
    calculatedAt: new Date('2026-01-17T00:00:00Z'),
  });

  console.log('[analytics-service] seed done');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
