import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../../../.env') });

export const env = {
  dbUrl: process.env.PRODUCT_SERVICE_DB ?? 'postgres://user:pass@localhost:5434/product_db',
  grpcPort: Number(process.env.GRPC_PRODUCT_PORT ?? 50053),
};
