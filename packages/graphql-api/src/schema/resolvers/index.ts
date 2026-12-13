import { requireAuth, requireRole } from '../../context';
import type { GraphQLContext } from '../../context';
import { GraphQLScalarType } from 'graphql';
import { userResolver } from './user.resolver';
import { clientResolver } from './client.resolver';
import { segmentResolver } from './segment.resolver';
import { productResolver } from './product.resolver';
import { campaignResolver } from './campaign.resolver';
import { offerResolver } from './offer.resolver';
import { responseResolver } from './response.resolver';
import { analyticsResolver } from './analytics.resolver';
import { notificationResolver } from './notification.resolver';
import { mutationResolver } from './mutation.resolver';

const JSONScalar = new GraphQLScalarType({
  name: 'JSON',
  description: 'Произвольный JSON-объект',
  serialize: (v) => v,
  parseValue: (v) => v,
});

export const resolvers = {
  JSON: JSONScalar,
  Query: {
    ...Object.fromEntries(Object.entries({
      ...userResolver.Query,
      ...clientResolver.Query,
      ...segmentResolver.Query,
      ...productResolver.Query,
      ...campaignResolver.Query,
      ...offerResolver.Query,
      ...responseResolver.Query,
      ...analyticsResolver.Query,
      ...notificationResolver.Query,
    }).map(([field, resolver]) => [field, async (parent: unknown, args: unknown, ctx: GraphQLContext, info: unknown) => {
      if (field === 'me') return (resolver as any)(parent, args, ctx, info);
      if (['getCampaignStats', 'getProductStats', 'getSalesReport', 'getConversionReport'].includes(field)) requireRole(ctx, ['admin', 'analyst']);
      else if (['getUsers', 'getUser', 'getNotifications'].includes(field)) requireRole(ctx, ['admin']);
      else if (['getClient', 'getClients', 'searchClients', 'getSegments', 'getSegment', 'getCampaigns', 'getCampaign', 'getOffers', 'getOffer', 'getResponses'].includes(field)) requireRole(ctx, ['admin', 'marketing', 'analyst']);
      else requireAuth(ctx);
      return (resolver as any)(parent, args, ctx, info);
    }])),
  },
  Mutation: {
    ...mutationResolver.Mutation,
  },
  Client: { ...clientResolver.Client },
  Campaign: { ...campaignResolver.Campaign },
  Product: { category: async (parent: any, _: unknown, ctx: GraphQLContext) => parent.category ?? ctx.clients.product.getCategory(parent.categoryId) },
  Offer: { ...offerResolver.Offer },
  Response: { ...responseResolver.Response },
  Notification: { ...notificationResolver.Notification },
};
