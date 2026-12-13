import { loadPackageDefinition, Server, ServerCredentials } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { env } from './config/env';
import { UserRepository } from './repositories/UserRepository';
import { createLogger } from '@bank/shared';

const logger = createLogger('user-service');

const packageDef = loadSync('../../proto/user.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const grpcObj: any = loadPackageDefinition(packageDef);
const UserService: any = grpcObj.user.UserService;
const userRepo = new UserRepository();
const server = new Server();
server.addService(UserService.service, {
  GetUser: async (call: any, callback: any) => {
    try {
      const u = await userRepo.findById(call.request.id);
      callback(null, u ? {
        id: u.id, role_id: u.role.id, email: u.email, first_name: u.firstName, last_name: u.lastName, phone: u.phone ?? '',
        status: u.status, created_at: u.createdAt, role: u.role ? { id: u.role.id, name: u.role.name, description: u.role.description ?? '' } : { id: 0, name: 'unknown', description: '' },
      } : { id: 0 });
    } catch (e: any) { callback(e, null); }
  },
  GetUsers: async (call: any, callback: any) => {
    try {
      const users = await userRepo.findAll({
        role: call.request.role || undefined,
        status: call.request.status || undefined,
      });
      callback(null, { items: users.map((u: any) => ({
        id: u.id, role_id: u.role.id, email: u.email, first_name: u.firstName, last_name: u.lastName, phone: u.phone ?? '',
        status: u.status, created_at: u.createdAt, role: u.role ? { id: u.role.id, name: u.role.name, description: u.role.description ?? '' } : { id: 0, name: 'unknown', description: '' },
      })) });
    } catch (e: any) { callback(e, null); }
  },
  CreateUser: async (call: any, callback: any) => {
    try {
      const u = await userRepo.create({
        role_id: call.request.role_id, email: call.request.email,
        password_hash: await userRepo.hashPassword(call.request.password), first_name: call.request.first_name,
        last_name: call.request.last_name, phone: call.request.phone,
        status: call.request.status,
      });
      callback(null, {
        id: u.id, role_id: u.role.id, email: u.email, first_name: u.firstName, last_name: u.lastName, phone: u.phone ?? '',
        status: u.status, created_at: u.createdAt, role: u.role ? { id: u.role.id, name: u.role.name, description: u.role.description ?? '' } : { id: 0, name: 'unknown', description: '' },
      });
    } catch (e: any) { callback(e, null); }
  },
  UpdateUser: async (call: any, callback: any) => {
    try {
      const u = await userRepo.update(call.request.id, {
        email: call.request.email, firstName: call.request.first_name,
        lastName: call.request.last_name, phone: call.request.phone,
        status: call.request.status,
      });
      callback(null, {
        id: u.id, role_id: u.role.id, email: u.email, first_name: u.firstName, last_name: u.lastName, phone: u.phone ?? '',
        status: u.status, created_at: u.createdAt, role: u.role ? { id: u.role.id, name: u.role.name, description: u.role.description ?? '' } : { id: 0, name: 'unknown', description: '' },
      });
    } catch (e: any) { callback(e, null); }
  },

});
server.bindAsync(`0.0.0.0:${env.grpcUserPort}`, ServerCredentials.createInsecure(),
  (err: Error | null, port: number) => {
    if (err) { logger.error('gRPC bind failed', { error: err.message }); process.exit(1); }
    logger.info('gRPC server listening', { port });
  });
