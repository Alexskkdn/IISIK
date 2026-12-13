import { initSchema } from './db/schema';
import { NotificationRepository } from './repositories/NotificationRepository';

async function main(): Promise<void> {
  await initSchema();
  const rows = await new NotificationRepository().findAll({});
  console.log(`[notification-service] notifications in DB: ${rows.length}`);
  process.exit(0);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
