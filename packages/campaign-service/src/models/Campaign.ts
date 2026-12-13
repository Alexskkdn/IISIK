import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';

export class Campaign extends Model {
  declare id: number;
  declare segmentId: number | null;
  declare name: string;
  declare description: string | null;
  declare startDate: string;
  declare endDate: string;
  declare budget: number | null;
  declare status: string;
  declare createdBy: number | null;
}

Campaign.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    segmentId: { type: DataTypes.INTEGER, field: 'segment_id', allowNull: true },
    name: { type: DataTypes.STRING(200), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    startDate: { type: DataTypes.DATEONLY, field: 'start_date', allowNull: false },
    endDate: { type: DataTypes.DATEONLY, field: 'end_date', allowNull: false },
    budget: { type: DataTypes.DOUBLE, allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'draft' },
    createdBy: { type: DataTypes.INTEGER, field: 'created_by', allowNull: true },
  },
  { sequelize, tableName: 'campaigns', timestamps: false },
);
