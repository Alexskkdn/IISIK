import { loadPackageDefinition, ChannelCredentials, ServiceError } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { env } from '../../config/env';
import { logInfo } from '../../utils/logger';
import { withTimeoutAndRetry } from '../../utils/retry';
import { IUserClient } from '../interfaces/IUserClient';
import { IClientClient } from '../interfaces/IClientClient';
import { IProductClient } from '../interfaces/IProductClient';
import { ICampaignClient } from '../interfaces/ICampaignClient';
import { IOfferClient } from '../interfaces/IOfferClient';
import { IResponseClient } from '../interfaces/IResponseClient';
import { IAnalyticsClient } from '../interfaces/IAnalyticsClient';
import { INotificationClient } from '../interfaces/INotificationClient';
import { IAuthClient } from '../interfaces/IAuthClient';
import { getRedisClient, isRedisConnected, SESSION_TTL } from '../../utils/redis';
import { AppError } from '@bank/shared';
import { publishEvent } from '../../utils/kafka';

const PROTO_DIR = '../../proto';
const GRPC_TIMEOUT_MS = 5000;

type GrpcClient = any;
function grpcOptions() { return { deadline: new Date(Date.now() + GRPC_TIMEOUT_MS) }; }
function makeHost(host: string, port: number): string { return `${host}:${port}`; }

function loadService(pkg: string, service: string, file: string): GrpcClient {
  const packageDef = loadSync(`${PROTO_DIR}/${file}`, {
    keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
  });
  const grpcObj: any = loadPackageDefinition(packageDef);
  return grpcObj[pkg][service];
}

const mapUser = (u: any): any => !u?.id ? null : ({
  id: Number(u.id), email: u.email, firstName: u.first_name, lastName: u.last_name, phone: u.phone || null,
  role: u.role ? { id: Number(u.role.id), name: u.role.name, description: u.role.description || null }
    : { id: Number(u.role_id), name: 'unknown', description: null },
  status: u.status, createdAt: u.created_at,
});
const mapClient = (c: any): any => !c?.id ? null : ({
  id: Number(c.id), segmentId: Number(c.segment_id) || null, firstName: c.first_name, lastName: c.last_name,
  birthDate: c.birth_date || null, gender: c.gender || null, email: c.email || null, phone: c.phone || null,
  status: c.status, interactionHistory: [],
});
const mapSegment = (s: any): any => {
  if (!s?.id) return null;
  let criteria: any = s.criteria;
  if (typeof criteria === 'string') { try { criteria = JSON.parse(criteria); } catch { criteria = null; } }
  return { id: Number(s.id), name: s.name, description: s.description || null, criteria };
};
const mapCategory = (c: any): any => !c?.id ? null : ({ id: Number(c.id), name: c.name, description: c.description || null });
const mapProduct = (p: any): any => !p?.id ? null : ({
  id: Number(p.id), categoryId: Number(p.category_id), name: p.name, description: p.description || null,
  baseRate: p.base_rate, terms: p.terms || null, status: p.status,
});
const mapCampaign = (c: any): any => !c?.id ? null : ({
  id: Number(c.id), segmentId: Number(c.segment_id) || null, name: c.name, description: c.description || null,
  startDate: c.start_date, endDate: c.end_date, budget: c.budget, status: c.status, createdBy: Number(c.created_by) || null,
});
const mapOffer = (o: any): any => !o?.id ? null : ({
  id: Number(o.id), clientId: Number(o.client_id), productId: Number(o.product_id), campaignId: Number(o.campaign_id),
  forecastProbability: o.forecast_probability, status: o.status, createdAt: o.created_at, expiresAt: o.expires_at || null,
});
const mapResponse = (r: any): any => !r?.id ? null : ({
  id: Number(r.id), offerId: Number(r.offer_id), responseType: r.response_type, responseDate: r.response_date,
  channel: r.channel || null, comment: r.comment || null,
});
const mapNotification = (n: any): any => !n?.id ? null : ({
  id: Number(n.id), userId: Number(n.user_id), type: n.type, text: n.text, sentAt: n.sent_at, readStatus: n.read_status,
});
const mapCampaignStats = (s: any): any => !s?.campaign_id ? null : ({
  campaignId: Number(s.campaign_id), totalOffers: s.total_offers, totalResponses: s.total_responses,
  acceptedCount: s.accepted_count, rejectedCount: s.rejected_count, conversionRate: s.conversion_rate,
  roi: s.roi, calculatedAt: s.calculated_at,
});
const mapProductStats = (s: any): any => !s?.product_id ? null : ({
  productId: Number(s.product_id), totalOffers: s.total_offers, acceptedCount: s.accepted_count,
  conversionRate: s.conversion_rate, calculatedAt: s.calculated_at,
});

/** User service */
export class GrpcUserClient implements IUserClient {
  private client: any;
  constructor() {
    const Cls = loadService('user', 'UserService', 'user.proto');
    this.client = new Cls(makeHost(env.grpcUserHost, env.grpcUserPort), ChannelCredentials.createInsecure());
  }
  async getUser(id: number): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getUser({ id }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapUser(response)))), GRPC_TIMEOUT_MS);
  }
  async getUsers(filter: { role?: string; status?: string }): Promise<any[]> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getUsers({ role: filter.role ?? '', status: filter.status ?? '' }, grpcOptions(),
        (err: ServiceError | null, response: any) => err ? reject(err) : resolve((response?.items ?? []).map(mapUser)))), GRPC_TIMEOUT_MS);
  }
  async createUser(input: any): Promise<{ user: any; token: string }> {
    const user = await withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.createUser({ role_id: input.role === 'admin' ? 1 : input.role === 'marketing' ? 2 : input.role === 'analyst' ? 3 : 4, email: input.email, password: input.password,
        first_name: input.firstName, last_name: input.lastName, phone: input.phone ?? '', status: 'active' }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapUser(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
    return { user, token: '' };
  }
  async login(_input: any): Promise<{ user: any; token: string }> {
    throw new AppError('UNSUPPORTED_OPERATION', 'Use the dedicated AuthService for login.', undefined, 501);
  }
}

/** Client service */
export class GrpcClientClient implements IClientClient {
  private client: any;
  constructor() {
    const Cls = loadService('client', 'ClientService', 'client.proto');
    this.client = new Cls(makeHost(env.grpcClientHost, env.grpcClientPort), ChannelCredentials.createInsecure());
  }
  async getClient(id: number): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getClient({ id }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapClient(response)))), GRPC_TIMEOUT_MS);
  }
  async getClients(filter?: any): Promise<any[]> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getClients({ segment_id: filter?.segmentId ?? 0, status: filter?.status ?? '', search: filter?.search ?? '',
        order_by: filter?.sortBy ?? '', order_direction: filter?.sortOrder ?? 'ASC', limit: filter?.limit ?? 0, offset: filter?.offset ?? 0 }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve((response?.items ?? []).map(mapClient)))), GRPC_TIMEOUT_MS);
  }
  async searchClients(query: string): Promise<any[]> { return this.getClients({ search: query }); }
  async getSegments(): Promise<any[]> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getSegments({}, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve((response?.items ?? []).map(mapSegment)))), GRPC_TIMEOUT_MS);
  }
  async getSegment(id: number): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getSegment({ id }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapSegment(response)))), GRPC_TIMEOUT_MS);
  }
  async getInteractionHistory(_clientId: number): Promise<any[]> { return []; }
  async createClient(input: any): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.createClient({ segment_id: input.segmentId ?? 0, first_name: input.firstName, last_name: input.lastName,
        birth_date: input.birthDate ?? '', gender: input.gender ?? '', email: input.email ?? '', phone: input.phone ?? '',
        status: input.status ?? 'active' }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapClient(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
  }
  async updateClient(id: number, input: any): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.updateClient({ id, first_name: input.firstName ?? '', last_name: input.lastName ?? '', status: input.status ?? '',
        birth_date: input.birthDate ?? '', gender: input.gender ?? '', email: input.email ?? '', phone: input.phone ?? '', segment_id: input.segmentId ?? 0 }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapClient(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
  }
  async deleteClient(id: number): Promise<boolean> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.deleteClient({ id }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve(Boolean(response?.success)))), GRPC_TIMEOUT_MS, { retries: 0 });
  }
}

/** Product service */
export class GrpcProductClient implements IProductClient {
  private client: any;
  constructor() {
    const Cls = loadService('product', 'ProductService', 'product.proto');
    this.client = new Cls(makeHost(env.grpcProductHost, env.grpcProductPort), ChannelCredentials.createInsecure());
  }
  async getProduct(id: number): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getProduct({ id }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapProduct(response)))), GRPC_TIMEOUT_MS);
  }
  async getProducts(filter?: any): Promise<any[]> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getProducts({ category_id: filter?.categoryId ?? 0, status: filter?.status ?? '', order_by: filter?.sortBy ?? '', order_direction: filter?.sortOrder ?? 'ASC',
        limit: filter?.limit ?? 0, offset: filter?.offset ?? 0 }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve((response?.items ?? []).map(mapProduct)))), GRPC_TIMEOUT_MS);
  }
  async getCategories(): Promise<any[]> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getCategories({}, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve((response?.items ?? []).map(mapCategory)))), GRPC_TIMEOUT_MS);
  }
  async getCategory(id: number): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getCategory({ id }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapCategory(response)))), GRPC_TIMEOUT_MS);
  }
  async createProduct(input: any): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.createProduct({ category_id: input.categoryId, name: input.name, description: input.description ?? '',
        base_rate: input.baseRate ?? 0, terms: input.terms ?? '', status: input.status ?? 'active' }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapProduct(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
  }
  async updateProduct(id: number, input: any): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.updateProduct({ id, category_id: input.categoryId ?? 0, name: input.name ?? '', description: input.description ?? '',
        base_rate: input.baseRate ?? 0, terms: input.terms ?? '', status: input.status ?? '' }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapProduct(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
  }
  async deleteProduct(id: number): Promise<boolean> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.deleteProduct({ id }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve(Boolean(response?.success)))), GRPC_TIMEOUT_MS, { retries: 0 });
  }
}

/** Campaign service */
export class GrpcCampaignClient implements ICampaignClient {
  private client: any;
  constructor() {
    const Cls = loadService('campaign', 'CampaignService', 'campaign.proto');
    this.client = new Cls(makeHost(env.grpcCampaignHost, env.grpcCampaignPort), ChannelCredentials.createInsecure());
  }
  async getCampaign(id: number): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getCampaign({ id }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapCampaign(response)))), GRPC_TIMEOUT_MS);
  }
  async getCampaigns(filter?: any): Promise<any[]> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getCampaigns({ status: filter?.status ?? '', segment_id: filter?.segmentId ?? 0, order_by: filter?.sortBy ?? '', order_direction: filter?.sortOrder ?? 'ASC',
        limit: filter?.limit ?? 0, offset: filter?.offset ?? 0 }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve((response?.items ?? []).map(mapCampaign)))), GRPC_TIMEOUT_MS);
  }
  async createCampaign(input: any): Promise<any> {
    const campaign: any = await withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.createCampaign({ segment_id: input.segmentId, name: input.name, description: input.description ?? '',
        start_date: input.startDate, end_date: input.endDate, budget: input.budget ?? 0, created_by: input.createdBy }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapCampaign(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
    await publishEvent('campaigns.events', 'CampaignCreated', { campaignId: campaign.id, name: campaign.name });
    return campaign;
  }
  async launchCampaign(input: { campaignId: number }): Promise<any> {
    const campaign: any = await withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.launchCampaign({ campaign_id: input.campaignId }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapCampaign(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
    await publishEvent('campaigns.events', 'CampaignLaunched', { campaignId: campaign.id });
    return campaign;
  }
  async updateCampaign(id: number, input: any): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.updateCampaign({ id, name: input.name ?? '', description: input.description ?? '', status: input.status ?? '', budget: input.budget ?? 0 }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapCampaign(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
  }
  async deleteCampaign(id: number): Promise<boolean> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.deleteCampaign({ id }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve(Boolean(response?.success)))), GRPC_TIMEOUT_MS, { retries: 0 });
  }
}

/** Offer service */
export class GrpcOfferClient implements IOfferClient {
  private client: any;
  constructor() {
    const Cls = loadService('offer', 'OfferService', 'offer.proto');
    this.client = new Cls(makeHost(env.grpcOfferHost, env.grpcOfferPort), ChannelCredentials.createInsecure());
  }
  async getOffer(id: number): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getOffer({ id }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapOffer(response)))), GRPC_TIMEOUT_MS);
  }
  async getOffers(filter?: any): Promise<any[]> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getOffers({ client_id: filter?.clientId ?? 0, campaign_id: filter?.campaignId ?? 0,
        status: filter?.status ?? '', order_by: filter?.sortBy ?? '', order_direction: filter?.sortOrder ?? 'ASC', limit: filter?.limit ?? 0, offset: filter?.offset ?? 0 }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve((response?.items ?? []).map(mapOffer)))), GRPC_TIMEOUT_MS);
  }
  async getForecastByOfferId(offerId: number): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getForecast({ id: offerId }, grpcOptions(), (err: ServiceError | null, response: any) => {
        if (err) return reject(err);
        let factors: any = response?.factors;
        if (typeof factors === 'string') { try { factors = JSON.parse(factors); } catch { factors = {}; } }
        resolve(response?.id ? { id: response.id, model: response.model, probability: response.probability, factors } : null);
      })), GRPC_TIMEOUT_MS);
  }
  async createOffer(input: any): Promise<any> {
    const offer: any = await withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.createOffer({ client_id: input.clientId, product_id: input.productId, campaign_id: input.campaignId,
        forecast_probability: input.forecastProbability ?? 0, status: input.status ?? 'created', expires_at: input.expiresAt ?? '' }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapOffer(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
    await publishEvent('offers.events', 'OfferCreated', { offerId: offer.id, clientId: offer.clientId,
      productId: offer.productId, campaignId: offer.campaignId, status: offer.status });
    return offer;
  }
  async updateOfferStatus(id: number, status: string): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.updateOfferStatus({ id, status }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapOffer(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
  }
  async createResponse(input: any): Promise<any> {
    const ResponseService = loadService('response', 'ResponseService', 'response.proto');
    const responseClient = new ResponseService(makeHost(env.grpcResponseHost, env.grpcResponsePort), ChannelCredentials.createInsecure());
    const response = await withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      responseClient.createResponse({ offer_id: input.offerId, response_type: input.responseType,
        channel: input.channel ?? '', comment: input.comment ?? '' }, grpcOptions(),
      (err: ServiceError | null, value: any) => err ? reject(err) : resolve(value))), GRPC_TIMEOUT_MS, { retries: 0 });
    const offer = await this.updateOfferStatus(input.offerId, input.responseType === 'accepted' ? 'responded' : 'rejected');
    await publishEvent('offers.events', 'OfferResponded', { offerId: input.offerId, productId: offer.productId, campaignId: offer.campaignId,
      responseType: input.responseType, channel: input.channel ?? null });
    return { response: mapResponse(response), offer };
  }
}

/** Response service */
export class GrpcResponseClient implements IResponseClient {
  private client: any;
  constructor() {
    const Cls = loadService('response', 'ResponseService', 'response.proto');
    this.client = new Cls(makeHost(env.grpcResponseHost, env.grpcResponsePort), ChannelCredentials.createInsecure());
  }
  async getResponses(filter?: any): Promise<any[]> {
    if (filter?.clientId) {
      const offers = await new GrpcOfferClient().getOffers({ clientId: Number(filter.clientId) });
      const batches = await Promise.all(offers.map((offer: any) => this.getResponses({ offerId: offer.id })));
      let rows = batches.flat();
      if (filter?.sortBy) {
        const direction = filter.sortOrder === 'DESC' ? -1 : 1;
        rows = rows.sort((a: any, b: any) => a[filter.sortBy!] < b[filter.sortBy!] ? -direction : a[filter.sortBy!] > b[filter.sortBy!] ? direction : 0);
      }
      const offset = Math.max(0, filter?.offset ?? 0);
      return rows.slice(offset, filter?.limit != null ? offset + Math.max(0, filter.limit) : undefined);
    }
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getResponses({ offer_id: filter?.offerId ?? 0, client_id: 0, limit: filter?.limit ?? 0, offset: filter?.offset ?? 0,
        order_by: filter?.sortBy ?? '', order_direction: filter?.sortOrder ?? 'ASC' }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve((response?.items ?? []).map(mapResponse)))), GRPC_TIMEOUT_MS);
  }
}

/** Analytics service */
export class GrpcAnalyticsClient implements IAnalyticsClient {
  private client: any;
  constructor() {
    const Cls = loadService('analytics', 'AnalyticsService', 'analytics.proto');
    this.client = new Cls(makeHost(env.grpcAnalyticsHost, env.grpcAnalyticsPort), ChannelCredentials.createInsecure());
  }
  async getCampaignStats(campaignId: number): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getCampaignStats({ campaign_id: campaignId }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapCampaignStats(response)))), GRPC_TIMEOUT_MS);
  }
  async getProductStats(productId: number): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getProductStats({ product_id: productId }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapProductStats(response)))), GRPC_TIMEOUT_MS);
  }
  async getSalesReport(startDate: string, endDate: string): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getSalesReport({ start_date: startDate, end_date: endDate }, grpcOptions(), (err: ServiceError | null, response: any) => err ? reject(err) : resolve({
        totalOffers: response.total_offers, totalResponses: response.total_responses, acceptedCount: response.accepted_count,
        rejectedCount: response.rejected_count, conversionRate: response.conversion_rate, roi: response.roi,
      }))), GRPC_TIMEOUT_MS);
  }
  async getConversionReport(campaignId: number): Promise<any> { return this.getCampaignStats(campaignId); }
}

/** Notification service */
export class GrpcNotificationClient implements INotificationClient {
  private client: any;
  constructor() {
    const Cls = loadService('notification', 'NotificationService', 'notification.proto');
    this.client = new Cls(makeHost(env.grpcNotificationHost, env.grpcNotificationPort), ChannelCredentials.createInsecure());
  }
  async getNotifications(filter?: any): Promise<any[]> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.getNotifications({ user_id: filter?.userId ?? 0, read_status: filter?.readStatus ?? '', limit: 0, offset: 0 }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve((response?.items ?? []).map(mapNotification)))), GRPC_TIMEOUT_MS);
  }
  async createNotification(input: any): Promise<any> {
    return withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.createNotification({ user_id: input.userId, type: input.type, text: input.text }, grpcOptions(),
      (err: ServiceError | null, response: any) => err ? reject(err) : resolve(mapNotification(response)))), GRPC_TIMEOUT_MS, { retries: 0 });
  }
}

/** Authentication service */
export class GrpcAuthClient implements IAuthClient {
  private client: any;
  constructor() {
    const Cls = loadService('auth', 'AuthService', 'auth.proto');
    this.client = new Cls(makeHost(env.grpcAuthHost, env.grpcAuthPort), ChannelCredentials.createInsecure());
  }
  private async toPayload(response: any): Promise<any> {
    if (!response?.access_token || !response?.user) throw new Error('Invalid AuthService response');
    const u = response.user;
    const user = { id: Number(u.id), email: u.email, firstName: u.first_name, lastName: u.last_name,
      phone: u.phone || null, role: { id: Number(u.role_id), name: u.role_name, description: null },
      status: u.status, createdAt: u.created_at };
    const redis = await getRedisClient();
    if (!redis || !isRedisConnected()) throw new AppError('UNAVAILABLE', 'Redis is required to establish an authenticated session', undefined, 503);
    await redis.set(`session:${response.access_token}`, JSON.stringify({ userId: user.id, role: user.role.name }), { EX: SESSION_TTL });
    return { token: response.access_token, tokenType: response.token_type || 'Bearer', expiresIn: Number(response.expires_in || 3600), user };
  }
  async registerUser(input: any): Promise<any> {
    const response = await withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.register({ email: input.email, password: input.password, first_name: input.firstName,
        last_name: input.lastName, phone: input.phone ?? '' }, grpcOptions(),
      (err: ServiceError | null, value: any) => err ? reject(err) : resolve(value))), GRPC_TIMEOUT_MS, { retries: 0 });
    return this.toPayload(response);
  }
  async login(input: any): Promise<any> {
    const response = await withTimeoutAndRetry(() => new Promise((resolve, reject) =>
      this.client.login({ email: input.email, password: input.password }, grpcOptions(),
      (err: ServiceError | null, value: any) => err ? reject(err) : resolve(value))), GRPC_TIMEOUT_MS);
    return this.toPayload(response);
  }
}

logInfo('gRPC clients initialized', { user: env.grpcUserPort, client: env.grpcClientPort, product: env.grpcProductPort,
  campaign: env.grpcCampaignPort, offer: env.grpcOfferPort, response: env.grpcResponsePort,
  analytics: env.grpcAnalyticsPort, notification: env.grpcNotificationPort, auth: env.grpcAuthPort });
