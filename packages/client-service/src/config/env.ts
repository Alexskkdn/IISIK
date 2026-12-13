import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../../../.env') });

export const env = {
  dbUrl: process.env.CLIENT_SERVICE_DB ?? 'postgres://user:pass@localhost:5433/client_db',
  grpcClientPort: Number(process.env.GRPC_CLIENT_PORT ?? 50052),
};
