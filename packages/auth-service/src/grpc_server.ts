import { loadPackageDefinition, Server, ServerCredentials, status } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { env } from './config/env';
import { UserRepository } from './repositories/UserRepository';
import { RoleRepository } from './repositories/RoleRepository';
import { createSignToken } from '@bank/shared';

const expiresIn = Number(process.env.JWT_EXPIRES_IN ?? 3600);
const secret = process.env.JWT_SECRET;
if (!secret || secret === 'dev-secret-change-me') {
  console.warn('[auth-service] WARNING: using a development JWT secret; set a unique JWT_SECRET.');
}
const signToken = createSignToken(secret ?? 'dev-secret-change-me', expiresIn);
const packageDef = loadSync('../../proto/auth.proto', { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true });
const grpcObj: any = loadPackageDefinition(packageDef);
const AuthService: any = grpcObj.auth.AuthService;
const userRepo = new UserRepository();
const roleRepo = new RoleRepository();
const server = new Server();

function authResponse(user: any) {
  const accessToken = signToken({ sub: user.id, email: user.email, role: user.role.name });
  return {
    user: {
      id: user.id, email: user.email, first_name: user.firstName, last_name: user.lastName,
      phone: user.phone ?? '', role_id: user.role.id, role_name: user.role.name,
      status: user.status, created_at: user.createdAt,
    },
    access_token: accessToken, token_type: 'Bearer', expires_in: expiresIn,
  };
}

server.addService(AuthService.service, {
  Register: async (call: any, callback: any) => {
    try {
      const email = String(call.request.email ?? '').trim().toLowerCase();
      const password = String(call.request.password ?? '');
      if (!email || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) {
        return callback({ code: status.INVALID_ARGUMENT, details: 'A valid email and password of at least 8 characters are required' }, null);
      }
      if (await userRepo.findByEmail(email)) {
        return callback({ code: status.ALREADY_EXISTS, details: 'User already exists' }, null);
      }
      // Public registration can only create a regular client account.
      const role = await roleRepo.findByName('client');
      if (!role) return callback({ code: status.FAILED_PRECONDITION, details: 'Default client role is not seeded' }, null);
      const passwordHash = await userRepo.hashPassword(password);
      await userRepo.create({ role_id: role.id, email, password_hash: passwordHash,
        first_name: String(call.request.first_name ?? ''), last_name: String(call.request.last_name ?? ''),
        phone: String(call.request.phone ?? ''), status: 'active' });
      const user = await userRepo.findByEmail(email);
      if (!user) throw new Error('Registered user could not be reloaded');
      callback(null, authResponse(user));
    } catch (e: any) { callback(e, null); }
  },
  Login: async (call: any, callback: any) => {
    try {
      const email = String(call.request.email ?? '').trim().toLowerCase();
      const user = await userRepo.findByEmail(email);
      const passwordHash = await userRepo.findPasswordHash(email);
      const valid = !!user && !!passwordHash && await userRepo.verifyPassword(String(call.request.password ?? ''), passwordHash);
      if (!valid || !user || user.status !== 'active') {
        return callback({ code: status.UNAUTHENTICATED, details: 'Invalid email or password' }, null);
      }
      callback(null, authResponse(user));
    } catch (e: any) { callback(e, null); }
  },
});
server.bindAsync(`0.0.0.0:${env.grpcPort}`, ServerCredentials.createInsecure(), (err: Error | null, port: number) => {
  if (err) { console.error(err); process.exit(1); }
  console.log(`[auth-service] gRPC server listening on ${port}`);
});
