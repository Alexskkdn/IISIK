import { GraphQLContext } from '../../context';
import { AppError } from '@bank/shared';
import { requireAuth } from '../../context';

export const notificationResolver = {
  Query: {
    getNotifications: async (
      _: unknown,
      args: { readStatus?: string },
      ctx: GraphQLContext,
    ) => ctx.clients.notification.getNotifications({ readStatus: args.readStatus }),

    getMyNotifications: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const { userId } = requireAuth(ctx);
      return ctx.clients.notification.getNotifications({ userId });
    },
  },

  Notification: {
    user: async (parent: { userId: number }, _: unknown, ctx: GraphQLContext) => {
      const u = await ctx.clients.user.getUser(parent.userId);
      if (!u) throw AppError.notFound('User', parent.userId);
      return u;
    },
  },
};
