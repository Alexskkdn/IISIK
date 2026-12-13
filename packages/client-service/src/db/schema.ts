import { sequelize } from './connection';
import '../models/Segment';
import '../models/Client';
import '../models/InteractionHistory';

export async function initSchema(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
}
