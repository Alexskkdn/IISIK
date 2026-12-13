import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';

export class ProductStats extends Model {
  declare id: number;
  declare productId: number;
  declare totalOffers: number;
  declare acceptedCount: number;
  declare conversionRate: number;
  declare calculatedAt: Date;
}

ProductStats.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    productId: { type: DataTypes.INTEGER, field: 'product_id', allowNull: false },
    totalOffers: { type: DataTypes.INTEGER, field: 'total_offers', allowNull: false },
    acceptedCount: { type: DataTypes.INTEGER, field: 'accepted_count', allowNull: false },
    conversionRate: { type: DataTypes.DOUBLE, field: 'conversion_rate', allowNull: false },
    calculatedAt: { type: DataTypes.DATE, field: 'calculated_at', allowNull: false },
  },
  { sequelize, tableName: 'product_stats', timestamps: false },
);
