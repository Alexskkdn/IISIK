import { loadPackageDefinition, Server, ServerCredentials } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { env } from './config/env';
import { ProductRepository } from './repositories/ProductRepository';
import { CategoryRepository } from './repositories/CategoryRepository';
import { createLogger } from '@bank/shared';

const logger = createLogger('product-service');

const packageDef = loadSync('../../proto/product.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const grpcObj: any = loadPackageDefinition(packageDef);
const ProductService: any = grpcObj.product.ProductService;
const prodRepo = new ProductRepository();
const catRepo = new CategoryRepository();

function applyListOptions<T extends Record<string, any>>(rows: T[], request: any, allowed: string[]): T[] {
  const result = [...rows];
  const field = String(request.order_by ?? '');
  if (allowed.includes(field)) {
    const direction = String(request.order_direction ?? 'ASC').toUpperCase() === 'DESC' ? -1 : 1;
    result.sort((a, b) => { const av = a[field]; const bv = b[field]; if (av == null && bv == null) return 0;
      if (av == null) return direction; if (bv == null) return -direction; return av < bv ? -direction : av > bv ? direction : 0; });
  }
  const offset = Math.max(0, Number(request.offset) || 0);
  const limit = Math.max(0, Number(request.limit) || 0);
  return result.slice(offset, limit ? offset + limit : undefined);
}

const server = new Server();
server.addService(ProductService.service, {
  GetProduct: async (call: any, callback: any) => {
    try {
      const p = await prodRepo.findById(call.request.id);
      callback(null, p ? toGrpcProduct(p) : { id: 0 });
    } catch (e: any) { callback(e, null); }
  },
  GetProducts: async (call: any, callback: any) => {
    try {
      let products = await prodRepo.findAll({ categoryId: call.request.category_id || undefined, status: call.request.status || undefined });
      products = applyListOptions(products as any, call.request, ['id', 'name', 'baseRate', 'status']);
      callback(null, { items: products.map(toGrpcProduct) });
    } catch (e: any) { callback(e, null); }
  },
  GetCategory: async (call: any, callback: any) => {
    try {
      const c = await catRepo.findById(call.request.id);
      callback(null, c ? { id: c.id, name: c.name, description: c.description ?? '' } : { id: 0 });
    } catch (e: any) { callback(e, null); }
  },
  GetCategories: async (call: any, callback: any) => {
    try {
      const cats = await catRepo.findAll();
      callback(null, { items: cats.map((c: any) => ({ id: c.id, name: c.name, description: c.description ?? '' })) });
    } catch (e: any) { callback(e, null); }
  },
  CreateProduct: async (call: any, callback: any) => {
    try { const product = await prodRepo.create({ categoryId: call.request.category_id, name: call.request.name,
      description: call.request.description, baseRate: call.request.base_rate, terms: call.request.terms, status: call.request.status });
      callback(null, toGrpcProduct(product)); } catch (e: any) { callback(e, null); }
  },
  UpdateProduct: async (call: any, callback: any) => {
    try { const product = await prodRepo.update(call.request.id, { categoryId: call.request.category_id || undefined,
      name: call.request.name || undefined, description: call.request.description || undefined,
      baseRate: call.request.base_rate || undefined, terms: call.request.terms || undefined, status: call.request.status || undefined });
      callback(null, product ? toGrpcProduct(product) : { id: 0 }); } catch (e: any) { callback(e, null); }
  },
  DeleteProduct: async (call: any, callback: any) => {
    try { callback(null, { success: await prodRepo.delete(call.request.id), message: '' }); } catch (e: any) { callback(e, null); }
  },
});
function toGrpcProduct(p: any) {
  return {
    id: p.id, category_id: p.categoryId, name: p.name, description: p.description ?? '',
    base_rate: p.baseRate ?? 0, terms: p.terms ?? '', status: p.status,
  };
}
server.bindAsync(`0.0.0.0:${env.grpcPort}`, ServerCredentials.createInsecure(),
  (err: Error | null, port: number) => {
    if (err) { logger.error('gRPC bind failed', { error: err.message }); process.exit(1); }
    logger.info('gRPC server listening', { port });
  });
