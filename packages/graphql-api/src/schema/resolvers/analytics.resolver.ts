import { GraphQLContext } from '../../context';
import { AppError } from '@bank/shared';
import { withCache } from '../../utils/cache';
import { cacheKey } from '../../utils/redis';

export const analyticsResolver = {
  Query: {
    getCampaignStats: async (
      _: unknown,
      args: { campaignId: string },
      ctx: GraphQLContext,
    ) => {
      const s = await withCache(cacheKey.campaignStats(Number(args.campaignId)), () =>
        ctx.clients.analytics.getCampaignStats(Number(args.campaignId)),
      );
      if (!s) throw AppError.notFound('CampaignStats', args.campaignId);
      return s;
    },

    getProductStats: async (
      _: unknown,
      args: { productId: string },
      ctx: GraphQLContext,
    ) => {
      const s = await withCache(cacheKey.productStats(Number(args.productId)), () =>
        ctx.clients.analytics.getProductStats(Number(args.productId)),
      );
      if (!s) throw AppError.notFound('ProductStats', args.productId);
      return s;
    },

    getSalesReport: async (
      _: unknown,
      args: { startDate: string; endDate: string },
      ctx: GraphQLContext,
    ) => {
      const key = `cache:sales_report:${args.startDate}:${args.endDate}`;
      return withCache(key, () =>
        ctx.clients.analytics.getSalesReport(args.startDate, args.endDate),
      );
    },

    getConversionReport: async (
      _: unknown,
      args: { campaignId: string },
      ctx: GraphQLContext,
    ) => {
      const s = await withCache(cacheKey.campaignStats(Number(args.campaignId)), () =>
        ctx.clients.analytics.getCampaignStats(Number(args.campaignId)),
      );
      if (!s) throw AppError.notFound('CampaignStats', args.campaignId);
      return s;
    },
  },
};
