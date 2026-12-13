import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';

export class Offer extends Model {
  declare id: number;
  declare clientId: number;
  declare productId: number;
  declare campaignId: number;
  declare forecastProbability: number | null;
  declare status: string;
  declare createdAt: Date;
  declare expiresAt: Date | null;
}

Offer.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    clientId: { type: DataTypes.INTEGER, field: 'client_id', allowNull: false },
    productId: { type: DataTypes.INTEGER, field: 'product_id', allowNull: false },
    campaignId: { type: DataTypes.INTEGER, field: 'campaign_id', allowNull: false },
    forecastProbability: { type: DataTypes.DOUBLE, field: 'forecast_probability', allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'created' },
    createdAt: { type: DataTypes.DATE, field: 'created_at', allowNull: false, defaultValue: DataTypes.NOW },
    expiresAt: { type: DataTypes.DATE, field: 'expires_at', allowNull: true },
  },
  { sequelize, tableName: 'offers', timestamps: false },
);
