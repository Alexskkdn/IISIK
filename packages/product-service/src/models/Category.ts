import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';

export class Category extends Model {
  declare id: number;
  declare name: string;
  declare description: string | null;
}

Category.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, tableName: 'categories', timestamps: false },
);
