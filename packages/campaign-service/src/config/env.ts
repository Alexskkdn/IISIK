import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../../../.env') });

export const env = {
  dbUrl: process.env.CAMPAIGN_SERVICE_DB ?? 'postgres://user:pass@localhost:5435/campaign_db',
  grpcPort: Number(process.env.GRPC_CAMPAIGN_PORT ?? 50054),
};
