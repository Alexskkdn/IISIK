import { initSchema } from './schema';
import { Response } from '../models/Response';

async function seed(): Promise<void> {
  await initSchema();

  if ((await Response.count()) > 0) {
    console.log('[response-service] already seeded');
    process.exit(0);
  }

  await Response.create({
    offerId: 1,
    responseType: 'accepted',
    responseDate: new Date('2026-01-16T14:20:00Z'),
    channel: 'email',
    comment: 'Клиент принял предложение',
  });

  console.log('[response-service] seed done');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
