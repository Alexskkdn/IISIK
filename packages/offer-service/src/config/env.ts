import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../../../.env') });

export const env = {
  dbUrl: process.env.OFFER_SERVICE_DB ?? 'postgres://user:pass@localhost:5436/offer_db',
  grpcPort: Number(process.env.GRPC_OFFER_PORT ?? 50055),
};
