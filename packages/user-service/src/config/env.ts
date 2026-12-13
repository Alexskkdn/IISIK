import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../../../.env') });

export const env = {
  dbUrl: process.env.USER_SERVICE_DB ?? 'postgres://user:pass@localhost:5432/user_db',
  grpcUserPort: Number(process.env.GRPC_USER_PORT ?? 50051),
};
