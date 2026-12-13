import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';

export class CampaignStats extends Model {
  declare id: number;
  declare campaignId: number;
  declare totalOffers: number;
  declare totalResponses: number;
  declare acceptedCount: number;
  declare rejectedCount: number;
  declare conversionRate: number;
  declare roi: number | null;
  declare calculatedAt: Date;
}

CampaignStats.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    campaignId: { type: DataTypes.INTEGER, field: 'campaign_id', allowNull: false },
    totalOffers: { type: DataTypes.INTEGER, field: 'total_offers', allowNull: false },
    totalResponses: { type: DataTypes.INTEGER, field: 'total_responses', allowNull: false },
    acceptedCount: { type: DataTypes.INTEGER, field: 'accepted_count', allowNull: false },
    rejectedCount: { type: DataTypes.INTEGER, field: 'rejected_count', allowNull: false },
    conversionRate: { type: DataTypes.DOUBLE, field: 'conversion_rate', allowNull: false },
    roi: { type: DataTypes.DOUBLE, allowNull: true },
    calculatedAt: { type: DataTypes.DATE, field: 'calculated_at', allowNull: false },
  },
  { sequelize, tableName: 'campaign_stats', timestamps: false },
);
