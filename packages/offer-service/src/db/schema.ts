import { sequelize } from './connection';
import '../models/Offer';
import '../models/Forecast';

export async function initSchema(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
}
