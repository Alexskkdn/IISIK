import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../../.env') });
import { Kafka, logLevel } from 'kafkajs';
import { CampaignStats } from './models/CampaignStats';
import { ProductStats } from './models/ProductStats';
import { ProcessedEvent } from './models/ProcessedEvent';
import { sequelize } from './db/connection';
import { initSchema } from './db/schema';

const kafka = new Kafka({
  clientId: 'analytics-service',
  brokers: [process.env.KAFKA_BROKERS ?? 'localhost:29092'],
  logLevel: logLevel.WARN,
});

async function handleOfferResponded(event: any, transaction: any): Promise<void> {
  const campaignId = Number(event.campaignId);
  if (!campaignId) throw new Error('OfferResponded event is missing campaignId');
  const stats = await CampaignStats.findOne({ where: { campaignId }, transaction }) ?? await CampaignStats.create({
    campaignId, totalOffers: 0, totalResponses: 0, acceptedCount: 0, rejectedCount: 0,
    conversionRate: 0, roi: 0, calculatedAt: new Date(),
  }, { transaction });
  stats.totalResponses = (stats.totalResponses ?? 0) + 1;
  if (event.responseType === 'accepted') stats.acceptedCount = (stats.acceptedCount ?? 0) + 1;
  else if (event.responseType === 'rejected') stats.rejectedCount = (stats.rejectedCount ?? 0) + 1;
  stats.conversionRate = stats.totalResponses ? stats.acceptedCount / stats.totalResponses : 0;
  stats.calculatedAt = new Date();
  await stats.save({ transaction });
}

async function updateProductStats(productId: number, eventType: string, responseType: string | undefined, transaction: any): Promise<void> {
  if (!productId) return;
  const stats = await ProductStats.findOne({ where: { productId }, transaction }) ?? await ProductStats.create({
    productId, totalOffers: 0, acceptedCount: 0, conversionRate: 0, calculatedAt: new Date(),
  }, { transaction });
  if (eventType === 'OfferCreated') stats.totalOffers = (stats.totalOffers ?? 0) + 1;
  if (eventType === 'OfferResponded' && responseType === 'accepted') stats.acceptedCount = (stats.acceptedCount ?? 0) + 1;
  stats.conversionRate = stats.totalOffers ? stats.acceptedCount / stats.totalOffers : 0;
  stats.calculatedAt = new Date();
  await stats.save({ transaction });
}

async function processEvent(topic: string, partition: number, message: any): Promise<void> {
  const value = message.value ? JSON.parse(message.value.toString()) : {};
  const eventId = String(value.eventId ?? `${topic}:${partition}:${message.offset}`);
  await sequelize.transaction(async (transaction) => {
    const processed = await ProcessedEvent.findByPk(eventId, { transaction });
    if (processed) return;

    if (value.eventType === 'OfferResponded') {
      await handleOfferResponded(value, transaction);
      await updateProductStats(Number(value.productId), 'OfferResponded', value.responseType, transaction);
    } else if (value.eventType === 'OfferCreated') {
      const campaignId = Number(value.campaignId);
      if (!campaignId) throw new Error('OfferCreated event is missing campaignId');
      const stats = await CampaignStats.findOne({ where: { campaignId }, transaction }) ?? await CampaignStats.create({
        campaignId, totalOffers: 0, totalResponses: 0, acceptedCount: 0, rejectedCount: 0,
        conversionRate: 0, roi: 0, calculatedAt: new Date(),
      }, { transaction });
      stats.totalOffers = (stats.totalOffers ?? 0) + 1;
      stats.calculatedAt = new Date();
      await stats.save({ transaction });
      await updateProductStats(Number(value.productId), 'OfferCreated', undefined, transaction);
    }

    await ProcessedEvent.create({ eventId, processedAt: new Date() }, { transaction });
  });
}

async function main(): Promise<void> {
  await initSchema();
  const consumer = kafka.consumer({ groupId: 'analytics-service' });
  await consumer.connect();
  await consumer.subscribe({ topic: 'offers.events', fromBeginning: false });
  await consumer.subscribe({ topic: 'offers.events.retry', fromBeginning: false });
  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      try {
        await processEvent(topic, partition, message);
      } catch (error: any) {
        const attemptHeader = message.headers?.['x-retry-count'];
        const attempt = Number(Buffer.isBuffer(attemptHeader) ? attemptHeader.toString() : attemptHeader ?? '0');
        const producer = kafka.producer();
        await producer.connect();
        try {
          if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
          const destination = attempt >= 2 ? 'offers.events.DLQ' : 'offers.events.retry';
          await producer.send({ topic: destination, messages: [{
            key: message.key ?? null,
            value: message.value ?? Buffer.from(''),
            headers: { 'x-retry-count': String(attempt + 1), 'x-original-topic': topic },
          }] });
          console.error(`[analytics] failed event routed to ${destination} after attempt ${attempt + 1}:`, error.message);
        } finally {
          await producer.disconnect();
        }
      }
    },
  });
  console.log('[analytics] Kafka consumer started, listening to offers.events and retry topic');
}

main().catch((error) => {
  console.error('[analytics] consumer fatal:', error);
  process.exit(1);
});
