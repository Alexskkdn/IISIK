import winston from 'winston';

const { combine, timestamp, json, errors, printf } = winston.format;

const logFormat = printf(({ level, message, timestamp, requestId, service, ...meta }) => {
  const obj: Record<string, unknown> = {
    timestamp,
    level,
    requestId,
    service,
    message,
  };
  if (meta && Object.keys(meta).length) obj.meta = meta;
  return JSON.stringify(obj);
});

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? 'info',
  format: combine(
    errors({ stack: true }),
    timestamp(),
    logFormat,
  ),
  defaultMeta: { service: 'graphql-api' },
  transports: [
    new winston.transports.Console(),
  ],
});

export interface LogFields {
  requestId?: string;
  userId?: number;
  [key: string]: unknown;
}

export function logInfo(message: string, fields: LogFields = {}): void {
  logger.info(message, fields);
}

export function logError(message: string, fields: LogFields = {}): void {
  logger.error(message, fields);
}

export function logWarn(message: string, fields: LogFields = {}): void {
  logger.warn(message, fields);
}
