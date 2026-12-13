import { sequelize } from './connection';
import '../models/Campaign';

export async function initSchema(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
}
