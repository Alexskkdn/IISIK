import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../../../.env') });

export const env = {
  dbUrl: process.env.RESPONSE_SERVICE_DB ?? 'postgres://user:pass@localhost:5437/response_db',
  grpcPort: Number(process.env.GRPC_RESPONSE_PORT ?? 50056),
};
