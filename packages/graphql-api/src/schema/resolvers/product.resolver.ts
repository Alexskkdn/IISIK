import { GraphQLContext } from '../../context';
import { AppError } from '@bank/shared';

export const productResolver = {
  Query: {
    getProducts: async (
      _: unknown,
      args: { filter?: { categoryId?: string; status?: string; sortBy?: string; sortOrder?: string; limit?: string; offset?: string } },
      ctx: GraphQLContext,
    ) => {
      const f = args.filter ?? {};
      return ctx.clients.product.getProducts({
        categoryId: f.categoryId ? Number(f.categoryId) : undefined,
        status: f.status,
        sortBy: f.sortBy,
        sortOrder: f.sortOrder as 'ASC' | 'DESC' | null | undefined,
        limit: f.limit ? Number(f.limit) : undefined,
        offset: f.offset ? Number(f.offset) : undefined,
      });
    },

    getProduct: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const p = await ctx.clients.product.getProduct(Number(args.id));
      if (!p) throw AppError.notFound('Product', args.id);
      return p;
    },

    getCategories: async (_: unknown, __: unknown, ctx: GraphQLContext) =>
      ctx.clients.product.getCategories(),
  },
};
