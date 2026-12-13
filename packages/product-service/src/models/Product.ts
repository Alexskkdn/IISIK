import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';
import { Category } from './Category';

export class Product extends Model {
  declare id: number;
  declare categoryId: number;
  declare name: string;
  declare description: string | null;
  declare baseRate: number | null;
  declare terms: string | null;
  declare status: string;
}

Product.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    categoryId: { type: DataTypes.INTEGER, field: 'category_id', allowNull: false },
    name: { type: DataTypes.STRING(200), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    baseRate: { type: DataTypes.DOUBLE, field: 'base_rate', allowNull: true },
    terms: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
  },
  { sequelize, tableName: 'products', timestamps: false },
);

Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });
Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
