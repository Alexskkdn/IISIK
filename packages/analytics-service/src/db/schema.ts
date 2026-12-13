import { sequelize } from './connection';
import '../models/CampaignStats';
import '../models/ProductStats';
import '../models/ProcessedEvent';

export async function initSchema(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
}
