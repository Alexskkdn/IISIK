import { sequelize } from './connection';
import '../models/Category';
import '../models/Product';

export async function initSchema(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
}
