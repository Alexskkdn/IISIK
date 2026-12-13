import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';

export class ProcessedEvent extends Model {
  declare eventId: string;
  declare processedAt: Date;
}

ProcessedEvent.init({
  eventId: { type: DataTypes.STRING(128), primaryKey: true, field: 'event_id' },
  processedAt: { type: DataTypes.DATE, allowNull: false, field: 'processed_at' },
}, { sequelize, tableName: 'processed_events', timestamps: false });
