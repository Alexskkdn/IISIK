import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';
import { Segment } from './Segment';

export class Client extends Model {
  declare id: number;
  declare segmentId: number | null;
  declare firstName: string;
  declare lastName: string;
  declare birthDate: string | null;
  declare gender: string | null;
  declare email: string | null;
  declare phone: string | null;
  declare status: string;
}

Client.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    segmentId: { type: DataTypes.INTEGER, field: 'segment_id', allowNull: true },
    firstName: { type: DataTypes.STRING(100), field: 'first_name', allowNull: false },
    lastName: { type: DataTypes.STRING(100), field: 'last_name', allowNull: false },
    birthDate: { type: DataTypes.DATEONLY, field: 'birth_date', allowNull: true },
    gender: { type: DataTypes.STRING(10), allowNull: true },
    email: { type: DataTypes.STRING(255), allowNull: true },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
  },
  { sequelize, tableName: 'clients', timestamps: false },
);

Client.belongsTo(Segment, { foreignKey: 'segmentId', as: 'segment' });
Segment.hasMany(Client, { foreignKey: 'segmentId', as: 'clients' });
