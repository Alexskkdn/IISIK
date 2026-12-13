import { initSchema } from './schema';
import { Category } from '../models/Category';
import { Product } from '../models/Product';

async function seed(): Promise<void> {
  await initSchema();

  if ((await Category.count()) > 0) {
    console.log('[product-service] already seeded');
    process.exit(0);
  }

  const cards = await Category.create({ name: 'Карты', description: 'Банковские карты' });
  const deposits = await Category.create({ name: 'Вклады', description: 'Депозитные продукты' });

  await Product.bulkCreate([
    {
      categoryId: cards.id,
      name: 'Кредитная карта Gold',
      description: 'Премиальная кредитная карта',
      baseRate: 19.9,
      terms: 'Льготный период 50 дней',
      status: 'active',
    },
    {
      categoryId: deposits.id,
      name: 'Вклад "Стабильный"',
      description: 'Вклад с фиксированной ставкой',
      baseRate: 8.5,
      terms: 'Срок 12 месяцев',
      status: 'active',
    },
  ]);

  console.log('[product-service] seed done');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
