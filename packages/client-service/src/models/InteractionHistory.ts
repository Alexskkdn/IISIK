import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';
import { Client } from './Client';

export class InteractionHistory extends Model {
  declare id: number;
  declare clientId: number;
  declare interactionType: string;
  declare interactionDate: Date;
  declare result: string | null;
}

InteractionHistory.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    clientId: { type: DataTypes.INTEGER, field: 'client_id', allowNull: false },
    interactionType: { type: DataTypes.STRING(50), field: 'interaction_type', allowNull: false },
    interactionDate: { type: DataTypes.DATE, field: 'interaction_date', allowNull: false },
    result: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, tableName: 'interaction_history', timestamps: false },
);

InteractionHistory.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });
Client.hasMany(InteractionHistory, { foreignKey: 'clientId', as: 'interactionHistory' });
