import { initSchema } from './schema';
import { Notification } from '../models/Notification';

async function seed(): Promise<void> {
  await initSchema();

  if ((await Notification.count()) > 0) {
    console.log('[notification-service] already seeded');
    process.exit(0);
  }

  await Notification.bulkCreate([
    {
      userId: 2,
      type: 'campaign_created',
      text: 'Кампания "Весенняя кампания 2026" создана',
      sentAt: new Date('2026-01-15T10:45:00Z'),
      readStatus: 'unread',
    },
  ]);

  console.log('[notification-service] seed done');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
