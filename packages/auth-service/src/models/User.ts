import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db/connection';
import { Role } from './Role';

export class User extends Model {
  declare id: number;
  declare roleId: number;
  declare email: string;
  declare passwordHash: string;
  declare firstName: string;
  declare lastName: string;
  declare phone: string | null;
  declare status: string;
  declare createdAt: Date;
  declare updatedAt: Date;
}

User.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    roleId: { type: DataTypes.INTEGER, field: 'role_id', allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), field: 'password_hash', allowNull: false },
    firstName: { type: DataTypes.STRING(100), field: 'first_name', allowNull: false },
    lastName: { type: DataTypes.STRING(100), field: 'last_name', allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' },
  },
  { sequelize, tableName: 'users', timestamps: true },
);

User.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });
Role.hasMany(User, { foreignKey: 'roleId', as: 'users' });
