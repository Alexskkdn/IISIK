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

export function createLogger(serviceName: string) {
  return winston.createLogger({
    level: process.env.LOG_LEVEL ?? 'info',
    format: combine(
      errors({ stack: true }),
      timestamp(),
      logFormat,
    ),
    defaultMeta: { service: serviceName },
    transports: [
      new winston.transports.Console(),
    ],
  });
}
