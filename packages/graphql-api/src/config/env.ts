import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../../../.env') });

export const env = {
  port: Number(process.env.GRAPHQL_PORT ?? 4000),
  clientsMode: (process.env.GRAPHQL_API_CLIENTS_MODE ?? 'mock') as 'mock' | 'grpc',

  // JWT
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
  jwtExpiresIn: Number(process.env.JWT_EXPIRES_IN ?? 3600), // seconds

  // Redis (sessions + cache)
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  redisEnabled: process.env.REDIS_ENABLED ?? 'true',

  // gRPC
  grpcUserHost: process.env.GRPC_USER_HOST ?? 'localhost',
  grpcUserPort: Number(process.env.GRPC_USER_PORT ?? 50051),
  grpcClientHost: process.env.GRPC_CLIENT_HOST ?? 'localhost',
  grpcClientPort: Number(process.env.GRPC_CLIENT_PORT ?? 50052),
  grpcProductHost: process.env.GRPC_PRODUCT_HOST ?? 'localhost',
  grpcProductPort: Number(process.env.GRPC_PRODUCT_PORT ?? 50053),
  grpcCampaignHost: process.env.GRPC_CAMPAIGN_HOST ?? 'localhost',
  grpcCampaignPort: Number(process.env.GRPC_CAMPAIGN_PORT ?? 50054),
  grpcOfferHost: process.env.GRPC_OFFER_HOST ?? 'localhost',
  grpcOfferPort: Number(process.env.GRPC_OFFER_PORT ?? 50055),
  grpcResponseHost: process.env.GRPC_RESPONSE_HOST ?? 'localhost',
  grpcResponsePort: Number(process.env.GRPC_RESPONSE_PORT ?? 50056),
  grpcAnalyticsHost: process.env.GRPC_ANALYTICS_HOST ?? 'localhost',
  grpcAnalyticsPort: Number(process.env.GRPC_ANALYTICS_PORT ?? 50057),
  grpcNotificationHost: process.env.GRPC_NOTIFICATION_HOST ?? 'localhost',
  grpcNotificationPort: Number(process.env.GRPC_NOTIFICATION_PORT ?? 50058),
  grpcAuthHost: process.env.GRPC_AUTH_HOST ?? 'localhost',
  grpcAuthPort: Number(process.env.GRPC_AUTH_PORT ?? 50059),

  // Kafka
  kafkaBrokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(','),
  kafkaClientId: process.env.KAFKA_CLIENT_ID ?? 'graphql-api',
};
