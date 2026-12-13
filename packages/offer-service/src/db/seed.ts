import { initSchema } from './schema';
import { Offer } from '../models/Offer';
import { Forecast } from '../models/Forecast';

async function seed(): Promise<void> {
  await initSchema();

  if ((await Offer.count()) > 0) {
    console.log('[offer-service] already seeded');
    process.exit(0);
  }

  await Offer.bulkCreate([
    {
      clientId: 1,
      productId: 1,
      campaignId: 1,
      forecastProbability: 0.75,
      status: 'created',
      createdAt: new Date('2026-01-15T11:00:00Z'),
      expiresAt: new Date('2026-02-15T23:59:59Z'),
    },
    {
      clientId: 2,
      productId: 2,
      campaignId: 1,
      forecastProbability: 0.62,
      status: 'sent',
      createdAt: new Date('2026-01-15T11:05:00Z'),
      expiresAt: new Date('2026-02-15T23:59:59Z'),
    },
  ]);

  await Forecast.create({
    offerId: 1,
    model: 'gradient_boosting',
    probability: 0.75,
    factors: { age: 0.15, income: 0.25, history: 0.35, segment: 0.25 },
  });

  console.log('[offer-service] seed done');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
