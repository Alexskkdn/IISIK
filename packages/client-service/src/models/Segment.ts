import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';

export class Segment extends Model {
  declare id: number;
  declare name: string;
  declare description: string | null;
  declare criteria: Record<string, unknown> | null;
}

Segment.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    criteria: { type: DataTypes.JSONB, allowNull: true },
  },
  { sequelize, tableName: 'segments', timestamps: false },
);
