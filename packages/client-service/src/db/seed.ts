import { initSchema } from './schema';
import { Segment } from '../models/Segment';
import { Client } from '../models/Client';
import { InteractionHistory } from '../models/InteractionHistory';

async function seed(): Promise<void> {
  await initSchema();

  if ((await Segment.count()) > 0) {
    console.log('[client-service] already seeded');
    process.exit(0);
  }

  const premium = await Segment.create({
    name: 'Премиум',
    description: 'Клиенты с высоким доходом',
    criteria: { income: '> 5000 BYN' },
  });

  const mass = await Segment.create({
    name: 'Массовый',
    description: 'Стандартные клиенты',
    criteria: { income: '<= 5000 BYN' },
  });

  const clients = await Client.bulkCreate([
    {
      segmentId: premium.id,
      firstName: 'Пётр',
      lastName: 'Петров',
      birthDate: '1985-04-12',
      gender: 'male',
      email: 'petr@example.com',
      phone: '+375291112233',
      status: 'active',
    },
    {
      segmentId: mass.id,
      firstName: 'Ольга',
      lastName: 'Сидорова',
      birthDate: '1992-11-03',
      gender: 'female',
      email: 'olga@example.com',
      phone: '+375292223344',
      status: 'active',
    },
  ]);

  await InteractionHistory.bulkCreate([
    {
      clientId: clients[0].id,
      interactionType: 'offer_accepted',
      interactionDate: new Date('2025-12-01T10:00:00Z'),
      result: 'Кредитная карта одобрена',
    },
    {
      clientId: clients[0].id,
      interactionType: 'call',
      interactionDate: new Date('2025-12-15T14:30:00Z'),
      result: 'Клиент запросил информацию о вкладах',
    },
    {
      clientId: clients[1].id,
      interactionType: 'offer_rejected',
      interactionDate: new Date('2025-11-20T09:00:00Z'),
      result: 'Высокая ставка',
    },
  ]);

  console.log('[client-service] seed done');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
