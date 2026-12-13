import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';

export class Role extends Model {
  declare id: number;
  declare name: string;
  declare description: string | null;
}

Role.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, tableName: 'roles', timestamps: false },
);
