import { Kafka, Producer, logLevel } from 'kafkajs';
import { randomUUID } from 'node:crypto';
import { env } from '../config/env';
import { logInfo, logWarn } from './logger';

let producer: Producer | null = null;
let producerPromise: Promise<Producer | null> | null = null;
let ready = false;

async function getProducer(): Promise<Producer | null> {
  if (producer && ready) return producer;
  if (producerPromise) return producerPromise;
  producerPromise = (async () => {
    try {
      const kafka = new Kafka({ clientId: env.kafkaClientId, brokers: env.kafkaBrokers, logLevel: logLevel.WARN });
      const instance = kafka.producer({ allowAutoTopicCreation: true });
      await instance.connect();
      producer = instance;
      ready = true;
      instance.on(instance.events.DISCONNECT, () => { ready = false; });
      logInfo('kafka producer connected', { brokers: env.kafkaBrokers });
      return instance;
    } catch (error) {
      ready = false;
      producer = null;
      logWarn('kafka producer unavailable', { error: (error as Error).message });
      return null;
    } finally {
      producerPromise = null;
    }
  })();
  return producerPromise;
}

export async function publishEvent(topic: string, eventType: string, event: Record<string, unknown>): Promise<void> {
  const instance = await getProducer();
  if (!instance) return;
  const eventId = randomUUID();
  const message = {
    key: String(event.id ?? event.campaignId ?? event.offerId ?? eventId),
    value: JSON.stringify({ eventId, eventType, ...event, publishedAt: new Date().toISOString() }),
  };
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await instance.send({ topic, messages: [message], acks: -1, timeout: 5000 });
      logInfo('kafka event published', { topic, eventType, eventId });
      return;
    } catch (error) {
      lastError = error;
      ready = false;
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
    }
  }
  ready = false;
  producer = null;
  await instance.disconnect().catch(() => undefined);
  logWarn('kafka event publish failed after retries; business operation remains committed', {
    topic, eventType, eventId, error: (lastError as Error)?.message,
  });
}

export function isKafkaReady(): boolean { return ready; }
