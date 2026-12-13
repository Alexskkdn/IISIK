import { createServer } from 'node:http';
import { createYoga } from 'graphql-yoga';
import { GraphQLError } from 'graphql';
import { AppError } from '@bank/shared';
import { env } from './config/env';
import { schema } from './schema';
import { createClients } from './clients/factory';
import { createContext, setClients } from './context';
import { formatError } from './utils/errors';
import { getRedisClient } from './utils/redis';
import { logInfo, logError } from './utils/logger';

async function main(): Promise<void> {
  const clients = createClients();
  setClients(clients);

  // Инициализируем Redis (сессии + кэш), не блокируя запуск API.
  getRedisClient().catch((err) =>
    logError('redis init failed', { error: (err as Error).message }),
  );

  if (env.jwtSecret === 'dev-secret-change-me') {
  console.warn('[graphql-api] WARNING: replace the development JWT_SECRET before using this outside a local demo.');
}

const yoga = createYoga({
    schema,
    context: async ({ request }) => createContext({ request }),
    graphiql: true,
    maskedErrors: {
      maskError(error) {
        const original = error instanceof GraphQLError ? error.originalError ?? error : error;
        const formatted = formatError(original);
        if (original instanceof AppError || original instanceof GraphQLError) return formatted;
        logError('unexpected graphql error', { error: (original as Error).message });
        return formatted;
      },
    },
  });

  const server = createServer(yoga);
  server.listen(env.port, () => {
    logInfo('GraphQL API started', { port: env.port, clientsMode: env.clientsMode });
    console.log(`[graphql-api] http://localhost:${env.port}/graphql`);
    console.log(`[graphql-api] clients mode: ${env.clientsMode}`);
  });
}

main().catch((e) => {
  logError('fatal startup error', { error: (e as Error).message });
  console.error(e);
  process.exit(1);
});
