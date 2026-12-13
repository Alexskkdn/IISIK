export const typeDefs = /* GraphQL */ `
  scalar JSON

  type Role {
    id: ID!
    name: String!
    description: String
  }

  type User {
    id: ID!
    email: String!
    firstName: String!
    lastName: String!
    phone: String
    role: Role!
    status: String!
    createdAt: String!
  }

  type Segment {
    id: ID!
    name: String!
    description: String
    criteria: JSON
  }

  type InteractionHistory {
    id: ID!
    interactionType: String!
    interactionDate: String!
    result: String
  }

  type Client {
    id: ID!
    firstName: String!
    lastName: String!
    birthDate: String
    gender: String
    email: String
    phone: String
    segment: Segment
    status: String!
    interactionHistory: [InteractionHistory!]!
  }

  type Category {
    id: ID!
    name: String!
    description: String
  }

  type Product {
    id: ID!
    name: String!
    description: String
    baseRate: Float
    terms: String
    category: Category!
    status: String!
  }

  type Campaign {
    id: ID!
    name: String!
    description: String
    startDate: String!
    endDate: String!
    budget: Float
    status: String!
    segment: Segment
    createdBy: User!
    offers: [Offer!]!
  }

  type Forecast {
    id: ID!
    model: String!
    probability: Float!
    factors: JSON
  }

  type Offer {
    id: ID!
    client: Client!
    product: Product!
    campaign: Campaign!
    forecastProbability: Float
    status: String!
    createdAt: String!
    expiresAt: String
    forecast: Forecast
    responses: [Response!]!
  }

  type Response {
    id: ID!
    offer: Offer!
    responseType: String!
    responseDate: String!
    channel: String
    comment: String
  }

  type CampaignStats {
    campaignId: ID!
    totalOffers: Int!
    totalResponses: Int!
    acceptedCount: Int!
    rejectedCount: Int!
    conversionRate: Float!
    roi: Float
    calculatedAt: String!
  }

  type ProductStats {
    productId: ID!
    totalOffers: Int!
    acceptedCount: Int!
    conversionRate: Float!
    calculatedAt: String!
  }

  type AggregationResult {
    totalOffers: Int!
    totalResponses: Int!
    acceptedCount: Int!
    rejectedCount: Int!
    conversionRate: Float!
    roi: Float
  }

  type Notification {
    id: ID!
    user: User!
    type: String!
    text: String!
    sentAt: String!
    readStatus: String!
  }

  type AuthPayload {
    token: String!
    tokenType: String!
    expiresIn: Int!
    user: User!
  }

  input ClientFilterInput {
    segmentId: ID
    status: String
    search: String
    sortBy: String
    sortOrder: String
    limit: Int
    offset: Int
  }

  input OfferFilterInput {
    clientId: ID
    campaignId: ID
    status: String
    sortBy: String
    sortOrder: String
    limit: Int
    offset: Int
  }

  input CampaignFilterInput {
    status: String
    segmentId: ID
    sortBy: String
    sortOrder: String
    limit: Int
    offset: Int
  }

  input ProductFilterInput {
    categoryId: ID
    status: String
    sortBy: String
    sortOrder: String
    limit: Int
    offset: Int
  }

  input ResponseFilterInput {
    offerId: ID
    clientId: ID
    sortBy: String
    sortOrder: String
    limit: Int
    offset: Int
  }

  input CreateClientInput {
    firstName: String!
    lastName: String!
    birthDate: String
    gender: String
    email: String
    phone: String
    segmentId: ID
    status: String
  }

  input UpdateClientInput {
    firstName: String
    lastName: String
    birthDate: String
    gender: String
    email: String
    phone: String
    segmentId: ID
    status: String
  }

  input CreateOfferInput {
    clientId: ID!
    productId: ID!
    campaignId: ID!
    forecastProbability: Float
    status: String
    expiresAt: String
  }

  input UpdateOfferStatusInput {
    status: String!
  }

  input CreateCampaignInput {
    name: String!
    description: String
    startDate: String!
    endDate: String!
    budget: Float
    segmentId: ID!
  }

  input LaunchCampaignInput {
    campaignId: ID!
  }

  input UpdateCampaignInput {
    name: String
    description: String
    status: String
    budget: Float
  }

  input CreateProductInput {
    categoryId: ID!
    name: String!
    description: String
    baseRate: Float
    terms: String
    status: String
  }

  input UpdateProductInput {
    categoryId: ID
    name: String
    description: String
    baseRate: Float
    terms: String
    status: String
  }

  input RespondToOfferInput {
    offerId: ID!
    responseType: String!
    channel: String
    comment: String
  }

  input CreateNotificationInput {
    userId: ID!
    type: String!
    text: String!
  }

  input RegisterInput {
    email: String!
    password: String!
    firstName: String!
    lastName: String!
    phone: String
  }

  input LoginInput {
    email: String!
    password: String!
  }

  type Query {
    me: User
    getUser(id: ID!): User
    getUsers(role: String, status: String): [User!]!

    getClient(id: ID!): Client
    getClients(filter: ClientFilterInput): [Client!]!
    searchClients(query: String!): [Client!]!

    getSegments: [Segment!]!
    getSegment(id: ID!): Segment

    getProducts(filter: ProductFilterInput): [Product!]!
    getProduct(id: ID!): Product
    getCategories: [Category!]!

    getCampaigns(filter: CampaignFilterInput): [Campaign!]!
    getCampaign(id: ID!): Campaign

    getOffers(filter: OfferFilterInput): [Offer!]!
    getOffer(id: ID!): Offer

    getResponses(filter: ResponseFilterInput): [Response!]!

    getCampaignStats(campaignId: ID!): CampaignStats
    getProductStats(productId: ID!): ProductStats
    getSalesReport(startDate: String!, endDate: String!): AggregationResult!
    getConversionReport(campaignId: ID!): CampaignStats

    getNotifications(readStatus: String): [Notification!]!
    getMyNotifications: [Notification!]!
  }

  type Mutation {
    createClient(input: CreateClientInput!): Client!
    updateClient(id: ID!, input: UpdateClientInput!): Client!
    deleteClient(id: ID!): Boolean!

    createOffer(input: CreateOfferInput!): Offer!
    updateOfferStatus(id: ID!, input: UpdateOfferStatusInput!): Offer!
    respondToOffer(input: RespondToOfferInput!): Response!

    createCampaign(input: CreateCampaignInput!): Campaign!
    updateCampaign(id: ID!, input: UpdateCampaignInput!): Campaign!
    deleteCampaign(id: ID!): Boolean!
    launchCampaign(input: LaunchCampaignInput!): Campaign!

    createProduct(input: CreateProductInput!): Product!
    updateProduct(id: ID!, input: UpdateProductInput!): Product!
    deleteProduct(id: ID!): Boolean!

    createNotification(input: CreateNotificationInput!): Notification!

    registerUser(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
  }
`;
