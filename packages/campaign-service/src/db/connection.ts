import { Sequelize } from 'sequelize';
import { env } from '../config/env';

export const sequelize = new Sequelize(env.dbUrl, {
  dialect: 'postgres',
  logging: false,
});
