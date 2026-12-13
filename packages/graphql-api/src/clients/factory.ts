import { env } from '../config/env';
import { IUserClient } from './interfaces/IUserClient';
import { IClientClient } from './interfaces/IClientClient';
import { IProductClient } from './interfaces/IProductClient';
import { ICampaignClient } from './interfaces/ICampaignClient';
import { IOfferClient } from './interfaces/IOfferClient';
import { IResponseClient } from './interfaces/IResponseClient';
import { IAnalyticsClient } from './interfaces/IAnalyticsClient';
import { INotificationClient } from './interfaces/INotificationClient';
import { IAuthClient } from './interfaces/IAuthClient';

import { MockUserClient } from './mock/MockUserClient';
import { MockClientClient } from './mock/MockClientClient';
import { MockProductClient } from './mock/MockProductClient';
import { MockCampaignClient } from './mock/MockCampaignClient';
import { MockOfferClient } from './mock/MockOfferClient';
import { MockResponseClient } from './mock/MockResponseClient';
import { MockAnalyticsClient } from './mock/MockAnalyticsClient';
import { MockNotificationClient } from './mock/MockNotificationClient';
import { MockAuthClient } from './mock/MockAuthClient';

import {
  GrpcUserClient,
  GrpcClientClient,
  GrpcProductClient,
  GrpcCampaignClient,
  GrpcOfferClient,
  GrpcResponseClient,
  GrpcAnalyticsClient,
  GrpcNotificationClient,
  GrpcAuthClient,
} from './grpc';

export interface ClientsBundle {
  user: IUserClient;
  client: IClientClient;
  product: IProductClient;
  campaign: ICampaignClient;
  offer: IOfferClient;
  response: IResponseClient;
  analytics: IAnalyticsClient;
  notification: INotificationClient;
  auth: IAuthClient;
}

export function createClients(): ClientsBundle {
  if (env.clientsMode === 'mock') {
    return {
      user: new MockUserClient(),
      client: new MockClientClient(),
      product: new MockProductClient(),
      campaign: new MockCampaignClient(),
      offer: new MockOfferClient(),
      response: new MockResponseClient(),
      analytics: new MockAnalyticsClient(),
      notification: new MockNotificationClient(),
      auth: new MockAuthClient(),
    };
  }

  // Реальные gRPC-клиенты (ЛР6). Поднимаются соответствующие gRPC-серверы
  // в каждом сервисном пакете.
  return {
    user: new GrpcUserClient(),
    client: new GrpcClientClient(),
    product: new GrpcProductClient(),
    campaign: new GrpcCampaignClient(),
    offer: new GrpcOfferClient(),
    response: new GrpcResponseClient(),
    analytics: new GrpcAnalyticsClient(),
    notification: new GrpcNotificationClient(),
    auth: new GrpcAuthClient(),
  };
}
