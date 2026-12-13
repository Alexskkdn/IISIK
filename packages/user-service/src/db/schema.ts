import { sequelize } from './connection';
import '../models/Role';
import '../models/User';

export async function initSchema(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
}
