import { GraphQLContext } from '../../context';
import { AppError } from '@bank/shared';
import { logInfo, logError } from '../../utils/logger';
import { withTimeoutAndRetry } from '../../utils/retry';
import { cacheDel, cacheDelPattern } from '../../utils/cache';
import { cacheKey } from '../../utils/redis';

export const mutationResolver = {
  Mutation: {
    // ---------- клиенты ----------
    createClient: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      const { userId } = requireRole(ctx, ['admin', 'marketing']);
      const c = await ctx.clients.client.createClient({
          firstName: args.input.firstName,
          lastName: args.input.lastName,
          birthDate: args.input.birthDate ?? null,
          gender: args.input.gender ?? null,
          email: args.input.email ?? null,
          phone: args.input.phone ?? null,
          segmentId: args.input.segmentId != null ? Number(args.input.segmentId) : null,
          status: args.input.status ?? 'active',
        });
      await cacheDel(cacheKey.client(c.id));
      logInfo('createClient mutation', { userId, clientId: c.id });
      return c;
    },

    updateClient: async (
      _: unknown,
      args: { id: string; input: any },
      ctx: GraphQLContext,
    ) => {
      requireRole(ctx, ['admin', 'marketing']);
      const c = await ctx.clients.client.updateClient(Number(args.id), {
        firstName: args.input.firstName,
        lastName: args.input.lastName,
        birthDate: args.input.birthDate,
        gender: args.input.gender,
        email: args.input.email,
        phone: args.input.phone,
        segmentId: args.input.segmentId != null ? Number(args.input.segmentId) : undefined,
        status: args.input.status,
      });
      await cacheDel(cacheKey.client(Number(args.id)));
      logInfo('updateClient mutation', { userId: ctx.userId, clientId: Number(args.id) });
      return c;
    },

    deleteClient: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      requireRole(ctx, ['admin']);
      const ok = await ctx.clients.client.deleteClient(Number(args.id));
      await cacheDel(cacheKey.client(Number(args.id)));
      logInfo('deleteClient mutation', { userId: ctx.userId, clientId: Number(args.id), ok });
      return ok;
    },

    // ---------- предложения ----------
    createOffer: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      requireRole(ctx, ['admin', 'marketing']);
      const offer = await ctx.clients.offer.createOffer({
          clientId: Number(args.input.clientId),
          productId: Number(args.input.productId),
          campaignId: Number(args.input.campaignId),
          forecastProbability: args.input.forecastProbability ?? null,
          status: args.input.status ?? 'created',
          expiresAt: args.input.expiresAt ?? null,
        });
      await cacheDel(cacheKey.offer(offer.id));
      await cacheDel(cacheKey.campaignStats(offer.campaignId));
      await cacheDelPattern(`cache:product_stats:*`);
      await cacheDelPattern('cache:sales_report:*');
      logInfo('createOffer mutation', { userId: ctx.userId, offerId: offer.id });
      return offer;
    },

    updateOfferStatus: async (
      _: unknown,
      args: { id: string; input: any },
      ctx: GraphQLContext,
    ) => {
      requireRole(ctx, ['admin', 'marketing']);
      const o = await withTimeoutAndRetry(
        (signal) =>
          ctx.clients.offer.updateOfferStatus(Number(args.id), args.input.status),
        5000,
        { retries: 2 },
      );
      await cacheDel(cacheKey.offer(Number(args.id)));
      await cacheDelPattern('cache:sales_report:*');
      await cacheDel(cacheKey.campaignStats(o.campaignId));
      await cacheDelPattern('cache:product_stats:*');
      logInfo('updateOfferStatus mutation', { userId: ctx.userId, offerId: Number(args.id), status: args.input.status });
      return o;
    },

    respondToOffer: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      const { userId } = requireRole(ctx, ['admin', 'marketing']);
      const { response, offer } = await ctx.clients.offer.createResponse({
        offerId: Number(args.input.offerId),
        responseType: args.input.responseType,
        channel: args.input.channel ?? null,
        comment: args.input.comment ?? null,
      });
      await cacheDelPattern('cache:sales_report:*');
      await cacheDel(cacheKey.campaignStats(offer.campaignId));
      await cacheDelPattern('cache:product_stats:*');
      logInfo('respondToOffer mutation', { userId, offerId: offer.id, responseType: args.input.responseType });
      return response;
    },

    // ---------- кампании ----------
    createCampaign: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      requireRole(ctx, ['marketing', 'admin']);
      const c = await ctx.clients.campaign.createCampaign({
        name: args.input.name,
        description: args.input.description ?? null,
        startDate: args.input.startDate,
        endDate: args.input.endDate,
        budget: args.input.budget ?? null,
        segmentId: Number(args.input.segmentId),
        createdBy: ctx.userId!,
      });
      await cacheDel(cacheKey.campaignStats(c.id));
      await cacheDelPattern('cache:sales_report:*');
      logInfo('createCampaign mutation', { userId: ctx.userId, campaignId: c.id });
      return c;
    },

    updateCampaign: async (_: unknown, args: { id: string; input: any }, ctx: GraphQLContext) => {
      requireRole(ctx, ['admin', 'marketing']);
      const campaign = await ctx.clients.campaign.updateCampaign(Number(args.id), args.input);
      await cacheDel(cacheKey.campaign(Number(args.id)));
      await cacheDel(cacheKey.campaignStats(Number(args.id)));
      await cacheDelPattern('cache:sales_report:*');
      return campaign;
    },

    deleteCampaign: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      requireRole(ctx, ['admin']);
      const deleted = await ctx.clients.campaign.deleteCampaign(Number(args.id));
      await cacheDel(cacheKey.campaign(Number(args.id)));
      await cacheDel(cacheKey.campaignStats(Number(args.id)));
      await cacheDelPattern('cache:sales_report:*');
      return deleted;
    },

    launchCampaign: async (
      _: unknown,
      args: { input: any },
      ctx: GraphQLContext,
    ) => {
      requireRole(ctx, ['marketing', 'admin']);
      const c = await ctx.clients.campaign.launchCampaign({
        campaignId: Number(args.input.campaignId),
      });
      await cacheDel(cacheKey.campaignStats(c.id));
      await cacheDelPattern('cache:sales_report:*');
      logInfo('launchCampaign mutation', { userId: ctx.userId, campaignId: c.id });
      return c;
    },

    createProduct: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      requireRole(ctx, ['admin', 'marketing']);
      const product = await ctx.clients.product.createProduct({ categoryId: Number(args.input.categoryId), name: args.input.name,
        description: args.input.description ?? null, baseRate: args.input.baseRate ?? null, terms: args.input.terms ?? null, status: args.input.status ?? 'active' });
      await cacheDelPattern('cache:product_stats:*');
      return product;
    },
    updateProduct: async (_: unknown, args: { id: string; input: any }, ctx: GraphQLContext) => {
      requireRole(ctx, ['admin', 'marketing']);
      const product = await ctx.clients.product.updateProduct(Number(args.id), { ...args.input,
        categoryId: args.input.categoryId != null ? Number(args.input.categoryId) : undefined });
      await cacheDelPattern('cache:product_stats:*');
      return product;
    },
    deleteProduct: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      requireRole(ctx, ['admin']);
      const deleted = await ctx.clients.product.deleteProduct(Number(args.id));
      await cacheDelPattern('cache:product_stats:*');
      return deleted;
    },

    // ---------- уведомления ----------
    createNotification: async (
      _: unknown,
      args: { input: any },
      ctx: GraphQLContext,
    ) => {
      requireRole(ctx, ['admin']);
      return ctx.clients.notification.createNotification({
        userId: Number(args.input.userId),
        type: args.input.type,
        text: args.input.text,
      });
    },

    // ---------- аутентификация ----------
    registerUser: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      const result = await ctx.clients.auth.registerUser({
        email: args.input.email,
        password: args.input.password,
        firstName: args.input.firstName,
        lastName: args.input.lastName,
        phone: args.input.phone ?? null,
      });
      logInfo('registerUser mutation', { userId: result.user.id, role: result.user.role.name });
      return result;
    },

    login: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      const result = await ctx.clients.auth.login({
        email: args.input.email,
        password: args.input.password,
      });
      logInfo('login mutation', { userId: result.user.id });
      return result;
    },
  },
};

function requireAuth(ctx: GraphQLContext): { userId: number } {
  if (!ctx.isAuthenticated || !ctx.userId) {
    throw new AppError('UNAUTHENTICATED', 'Требуется аутентификация', undefined, 401);
  }
  return { userId: ctx.userId };
}

function requireRole(ctx: GraphQLContext, allowedRoles: string[]): { userId: number } {
  if (!ctx.isAuthenticated || !ctx.userRole || !allowedRoles.includes(ctx.userRole)) {
    throw new AppError(
      'UNAUTHORIZED',
      `Требуется одна из ролей: ${allowedRoles.join(', ')}`,
      undefined,
      403,
    );
  }
  return requireAuth(ctx);
}
