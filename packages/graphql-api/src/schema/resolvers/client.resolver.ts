import { GraphQLContext } from '../../context';
import { AppError } from '@bank/shared';
import { withCache } from '../../utils/cache';
import { cacheKey } from '../../utils/redis';

export const clientResolver = {
  Query: {
    getClient: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const c = await withCache(cacheKey.client(Number(args.id)), () =>
        ctx.clients.client.getClient(Number(args.id)),
      );
      if (!c) throw AppError.notFound('Client', args.id);
      return c;
    },

    getClients: async (
      _: unknown,
      args: { filter?: { segmentId?: string; status?: string; search?: string; sortBy?: string; sortOrder?: string; limit?: string; offset?: string } },
      ctx: GraphQLContext,
    ) => {
      const f = args.filter ?? {};
      return ctx.clients.client.getClients({
        segmentId: f.segmentId ? Number(f.segmentId) : undefined,
        status: f.status,
        search: f.search,
        sortBy: f.sortBy,
        sortOrder: f.sortOrder as 'ASC' | 'DESC' | null | undefined,
        limit: f.limit ? Number(f.limit) : undefined,
        offset: f.offset ? Number(f.offset) : undefined,
      });
    },

    searchClients: async (_: unknown, args: { query: string }, ctx: GraphQLContext) =>
      ctx.clients.client.searchClients(args.query),
  },

  Client: {
    interactionHistory: async (
      parent: { id: number },
      _: unknown,
      ctx: GraphQLContext,
    ) => ctx.clients.client.getInteractionHistory(parent.id),
  },
};
