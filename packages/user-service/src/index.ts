import { initSchema } from './db/schema';
import { UserRepository } from './repositories/UserRepository';

async function main(): Promise<void> {
  await initSchema();
  const repo = new UserRepository();
  const users = await repo.findAll({});
  console.log(`[user-service] users in DB: ${users.length}`);
  process.exit(0);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
