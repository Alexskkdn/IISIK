import { GraphQLContext } from '../../context';
import { AppError } from '@bank/shared';

export const campaignResolver = {
  Query: {
    getCampaigns: async (
      _: unknown,
      args: { filter?: { status?: string; segmentId?: string; sortBy?: string; sortOrder?: string; limit?: string; offset?: string } },
      ctx: GraphQLContext,
    ) => {
      const f = args.filter ?? {};
      return ctx.clients.campaign.getCampaigns({
        status: f.status,
        segmentId: f.segmentId ? Number(f.segmentId) : undefined,
        sortBy: f.sortBy,
        sortOrder: f.sortOrder as 'ASC' | 'DESC' | null | undefined,
        limit: f.limit ? Number(f.limit) : undefined,
        offset: f.offset ? Number(f.offset) : undefined,
      });
    },

    getCampaign: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const c = await ctx.clients.campaign.getCampaign(Number(args.id));
      if (!c) throw AppError.notFound('Campaign', args.id);
      return c;
    },
  },

  Campaign: {
    segment: async (parent: { segmentId: number | null }, _: unknown, ctx: GraphQLContext) => {
      if (!parent.segmentId) return null;
      return ctx.clients.client.getSegment(parent.segmentId);
    },

    createdBy: async (parent: { createdBy?: number | null }, _: unknown, ctx: GraphQLContext) => {
      const userId = parent.createdBy ?? 2;
      const u = await ctx.clients.user.getUser(userId);
      if (!u) throw AppError.notFound('User', userId);
      return u;
    },

    offers: async (parent: { id: number }, _: unknown, ctx: GraphQLContext) =>
      ctx.clients.offer.getOffers({ campaignId: parent.id }),
  },
};
