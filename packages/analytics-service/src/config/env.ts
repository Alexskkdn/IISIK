import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../../../.env') });

export const env = {
  dbUrl: process.env.ANALYTICS_SERVICE_DB ?? 'postgres://user:pass@localhost:5438/analytics_db',
  kafkaBrokers: process.env.KAFKA_BROKERS ?? 'localhost:9092',
  grpcPort: Number(process.env.GRPC_ANALYTICS_PORT ?? 50057),
};
