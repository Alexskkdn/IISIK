import { GraphQLContext } from '../../context';
import { AppError } from '@bank/shared';

export const userResolver = {
  Query: {
    me: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      if (!ctx.userId) return null;
      return ctx.clients.user.getUser(ctx.userId);
    },

    getUser: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const user = await ctx.clients.user.getUser(Number(args.id));
      if (!user) throw AppError.notFound('User', args.id);
      return user;
    },

    getUsers: async (
      _: unknown,
      args: { role?: string; status?: string },
      ctx: GraphQLContext,
    ) => ctx.clients.user.getUsers(args),
  },
};
