import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';
import { Offer } from './Offer';

export class Forecast extends Model {
  declare id: number;
  declare offerId: number;
  declare model: string;
  declare probability: number;
  declare factors: Record<string, unknown> | null;
}

Forecast.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    offerId: { type: DataTypes.INTEGER, field: 'offer_id', allowNull: false },
    model: { type: DataTypes.STRING(100), allowNull: false },
    probability: { type: DataTypes.DOUBLE, allowNull: false },
    factors: { type: DataTypes.JSONB, allowNull: true },
  },
  { sequelize, tableName: 'forecasts', timestamps: false },
);

Forecast.belongsTo(Offer, { foreignKey: 'offerId', as: 'offer' });
Offer.hasMany(Forecast, { foreignKey: 'offerId', as: 'forecasts' });
