import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';

export class Notification extends Model {
  declare id: number;
  declare userId: number;
  declare type: string;
  declare text: string;
  declare sentAt: Date;
  declare readStatus: string;
}

Notification.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, field: 'user_id', allowNull: false },
    type: { type: DataTypes.STRING(50), allowNull: false },
    text: { type: DataTypes.TEXT, allowNull: false },
    sentAt: { type: DataTypes.DATE, field: 'sent_at', allowNull: false },
    readStatus: { type: DataTypes.STRING(20), field: 'read_status', allowNull: false, defaultValue: 'unread' },
  },
  { sequelize, tableName: 'notifications', timestamps: false },
);
