import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../../../.env') });

export const env = {
  dbUrl: process.env.NOTIFICATION_SERVICE_DB ?? 'postgres://user:pass@localhost:5439/notification_db',
  grpcPort: Number(process.env.GRPC_NOTIFICATION_PORT ?? 50058),
};
