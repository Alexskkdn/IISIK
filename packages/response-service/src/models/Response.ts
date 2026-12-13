import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';

export class Response extends Model {
  declare id: number;
  declare offerId: number;
  declare responseType: string;
  declare responseDate: Date;
  declare channel: string | null;
  declare comment: string | null;
}

Response.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    offerId: { type: DataTypes.INTEGER, field: 'offer_id', allowNull: false },
    responseType: { type: DataTypes.STRING(30), field: 'response_type', allowNull: false },
    responseDate: { type: DataTypes.DATE, field: 'response_date', allowNull: false },
    channel: { type: DataTypes.STRING(30), allowNull: true },
    comment: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, tableName: 'responses', timestamps: false },
);
