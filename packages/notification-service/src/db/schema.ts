import { sequelize } from './connection';
import '../models/Notification';

export async function initSchema(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
}
