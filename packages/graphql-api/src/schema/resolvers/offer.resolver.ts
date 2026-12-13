import { GraphQLContext } from '../../context';
import { AppError } from '@bank/shared';
import { withCache } from '../../utils/cache';
import { cacheKey } from '../../utils/redis';

export const offerResolver = {
  Query: {
    getOffers: async (
      _: unknown,
      args: { filter?: { clientId?: string; campaignId?: string; status?: string; sortBy?: string; sortOrder?: string; limit?: string; offset?: string } },
      ctx: GraphQLContext,
    ) => {
      const f = args.filter ?? {};
      return ctx.clients.offer.getOffers({
        clientId: f.clientId ? Number(f.clientId) : undefined,
        campaignId: f.campaignId ? Number(f.campaignId) : undefined,
        status: f.status,
        sortBy: f.sortBy,
        sortOrder: f.sortOrder as 'ASC' | 'DESC' | null | undefined,
        limit: f.limit ? Number(f.limit) : undefined,
        offset: f.offset ? Number(f.offset) : undefined,
      });
    },

    getOffer: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const o = await withCache(cacheKey.offer(Number(args.id)), () =>
        ctx.clients.offer.getOffer(Number(args.id)),
      );
      if (!o) throw AppError.notFound('Offer', args.id);
      return o;
    },
  },

  Offer: {
    client: async (parent: { clientId: number }, _: unknown, ctx: GraphQLContext) => {
      const c = await ctx.clients.client.getClient(parent.clientId);
      if (!c) throw AppError.notFound('Client', parent.clientId);
      return c;
    },

    product: async (parent: { productId: number }, _: unknown, ctx: GraphQLContext) => {
      const p = await ctx.clients.product.getProduct(parent.productId);
      if (!p) throw AppError.notFound('Product', parent.productId);
      return p;
    },

    campaign: async (parent: { campaignId: number }, _: unknown, ctx: GraphQLContext) => {
      const c = await ctx.clients.campaign.getCampaign(parent.campaignId);
      if (!c) throw AppError.notFound('Campaign', parent.campaignId);
      return c;
    },

    forecast: async (parent: { id: number }, _: unknown, ctx: GraphQLContext) =>
      ctx.clients.offer.getForecastByOfferId(parent.id),

    responses: async (parent: { id: number }, _: unknown, ctx: GraphQLContext) =>
      ctx.clients.response.getResponses({ offerId: parent.id }),
  },
};
