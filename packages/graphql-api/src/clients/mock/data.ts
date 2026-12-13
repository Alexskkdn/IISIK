import * as bcrypt from 'bcryptjs';
import type {
  UserDTO, ClientDTO, SegmentDTO, ProductDTO, CategoryDTO,
  CampaignDTO, OfferDTO, ResponseDTO, ForecastDTO,
  CampaignStatsDTO, ProductStatsDTO, NotificationDTO, InteractionHistoryDTO,
} from '@bank/shared';

export let roles = [
  { id: 1, name: 'admin', description: 'Администратор системы' },
  { id: 2, name: 'marketing', description: 'Маркетолог' },
  { id: 3, name: 'analyst', description: 'Аналитик' },
  { id: 4, name: 'client', description: 'Клиент банка' },
];

export let users: UserDTO[] = [
  {
    id: 1, email: 'admin@bank.by', firstName: 'Алексей', lastName: 'Админов',
    phone: '+375291000001', role: roles[0], status: 'active',
    createdAt: '2026-01-01T00:00:00Z', passwordHash: bcrypt.hashSync(process.env.ADMIN_PASSWORD ?? 'Admin123!', 10),
  },
  {
    id: 2, email: 'marketing@bank.by', firstName: 'Мария', lastName: 'Маркетова',
    phone: '+375291000002', role: roles[1], status: 'active',
    createdAt: '2026-01-02T00:00:00Z', passwordHash: bcrypt.hashSync(process.env.MARKETING_PASSWORD ?? 'Marketing123!', 10),
  },
  {
    id: 3, email: 'analyst@bank.by', firstName: 'Анна', lastName: 'Аналитикова',
    phone: '+375291000003', role: roles[2], status: 'active',
    createdAt: '2026-01-03T00:00:00Z', passwordHash: bcrypt.hashSync(process.env.ANALYST_PASSWORD ?? 'Analyst123!', 10),
  },
];

export let segments: SegmentDTO[] = [
  { id: 1, name: 'Премиум', description: 'Клиенты с высоким доходом', criteria: { income: '> 5000 BYN' } },
  { id: 2, name: 'Массовый', description: 'Стандартные клиенты', criteria: { income: '<= 5000 BYN' } },
];

export let clients: ClientDTO[] = [
  {
    id: 1, firstName: 'Пётр', lastName: 'Петров', birthDate: '1985-04-12', gender: 'male',
    email: 'petr@example.com', phone: '+375291112233', segment: segments[0], status: 'active',
  },
  {
    id: 2, firstName: 'Ольга', lastName: 'Сидорова', birthDate: '1992-11-03', gender: 'female',
    email: 'olga@example.com', phone: '+375292223344', segment: segments[1], status: 'active',
  },
];

export const interactionHistory: Record<number, InteractionHistoryDTO[]> = {
  1: [
    { id: 1, interactionType: 'offer_accepted', interactionDate: '2025-12-01T10:00:00Z', result: 'Кредитная карта одобрена' },
    { id: 2, interactionType: 'call', interactionDate: '2025-12-15T14:30:00Z', result: 'Запрос по вкладам' },
  ],
  2: [
    { id: 3, interactionType: 'offer_rejected', interactionDate: '2025-11-20T09:00:00Z', result: 'Высокая ставка' },
  ],
};

export const categories: CategoryDTO[] = [
  { id: 1, name: 'Карты', description: 'Банковские карты' },
  { id: 2, name: 'Вклады', description: 'Депозитные продукты' },
];

export const products: ProductDTO[] = [
  {
    id: 1, name: 'Кредитная карта Gold', description: 'Премиальная кредитная карта',
    baseRate: 19.9, terms: 'Льготный период 50 дней', category: categories[0], status: 'active',
  },
  {
    id: 2, name: 'Вклад "Стабильный"', description: 'Вклад с фиксированной ставкой',
    baseRate: 8.5, terms: 'Срок 12 месяцев', category: categories[1], status: 'active',
  },
];

export let campaigns: CampaignDTO[] = [
  {
    id: 1, name: 'Весенняя кампания 2026', description: 'Продвижение кредитных карт',
    startDate: '2026-03-01', endDate: '2026-05-31', budget: 50000,
    status: 'active', segmentId: 1, createdBy: 2,
  },
];

export let offers: OfferDTO[] = [
  {
    id: 1, clientId: 1, productId: 1, campaignId: 1, forecastProbability: 0.75,
    status: 'created', createdAt: '2026-01-15T11:00:00Z', expiresAt: '2026-02-15T23:59:59Z',
  },
  {
    id: 2, clientId: 2, productId: 2, campaignId: 1, forecastProbability: 0.62,
    status: 'sent', createdAt: '2026-01-15T11:05:00Z', expiresAt: '2026-02-15T23:59:59Z',
  },
];

/** Прогнозы по id предложения (ForecastDTO не содержит offerId) */
export const forecastByOffer: Record<number, ForecastDTO> = {
  1: {
    id: 1, model: 'gradient_boosting', probability: 0.75,
    factors: { age: 0.15, income: 0.25, history: 0.35, segment: 0.25 },
  },
};

export let responses: ResponseDTO[] = [
  {
    id: 1, offerId: 1, responseType: 'accepted', responseDate: '2026-01-16T14:20:00Z',
    channel: 'email', comment: 'Клиент принял предложение',
  },
];

export let campaignStats: CampaignStatsDTO[] = [
  {
    campaignId: 1, totalOffers: 1500, totalResponses: 450, acceptedCount: 320,
    rejectedCount: 130, conversionRate: 0.2133, roi: 2.45,
    calculatedAt: '2026-01-17T00:00:00Z',
  },
];

export let productStats: ProductStatsDTO[] = [
  {
    productId: 1, totalOffers: 800, acceptedCount: 190,
    conversionRate: 0.2375, calculatedAt: '2026-01-17T00:00:00Z',
  },
];

export let notifications: NotificationDTO[] = [
  {
    id: 1, userId: 2, type: 'campaign_created', text: 'Кампания "Весенняя кампания 2026" создана',
    sentAt: '2026-01-15T10:45:00Z', readStatus: 'unread',
  },
];
