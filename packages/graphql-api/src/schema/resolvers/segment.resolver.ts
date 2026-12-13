import { GraphQLContext } from '../../context';
import { AppError } from '@bank/shared';

export const segmentResolver = {
  Query: {
    getSegments: async (_: unknown, __: unknown, ctx: GraphQLContext) =>
      ctx.clients.client.getSegments(),

    getSegment: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const s = await ctx.clients.client.getSegment(Number(args.id));
      if (!s) throw AppError.notFound('Segment', args.id);
      return s;
    },
  },
};
