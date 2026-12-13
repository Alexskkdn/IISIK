import { GraphQLError } from 'graphql';
import { AppError } from '@bank/shared';

export function formatError(err: unknown): GraphQLError {
  if (err instanceof AppError) {
    return new GraphQLError(err.message, {
      extensions: { code: err.code, details: err.details },
    });
  }
  if (err instanceof GraphQLError) return err;
  const message = err instanceof Error ? err.message : 'Internal server error';
  return new GraphQLError(message, { extensions: { code: 'INTERNAL_ERROR' } });
}
