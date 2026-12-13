import { GraphQLContext } from '../../context';
import { AppError } from '@bank/shared';

export const responseResolver = {
  Query: {
    getResponses: async (
      _: unknown,
      args: { filter?: { offerId?: string; clientId?: string; sortBy?: string; sortOrder?: string; limit?: string; offset?: string } },
      ctx: GraphQLContext,
    ) => {
      const f = args.filter ?? {};
      return ctx.clients.response.getResponses({
        offerId: f.offerId ? Number(f.offerId) : undefined,
        clientId: f.clientId ? Number(f.clientId) : undefined,
        sortBy: f.sortBy,
        sortOrder: f.sortOrder as 'ASC' | 'DESC' | null | undefined,
        limit: f.limit ? Number(f.limit) : undefined,
        offset: f.offset ? Number(f.offset) : undefined,
      });
    },
  },

  Response: {
    offer: async (parent: { offerId: number }, _: unknown, ctx: GraphQLContext) => {
      const o = await ctx.clients.offer.getOffer(parent.offerId);
      if (!o) throw AppError.notFound('Offer', parent.offerId);
      return o;
    },
  },
};
