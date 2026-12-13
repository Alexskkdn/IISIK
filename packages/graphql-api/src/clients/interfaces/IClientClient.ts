import {
  ClientDTO,
  SegmentDTO,
  InteractionHistoryDTO,
  ClientFilterInput,
} from '@bank/shared';

export interface IClientClient {
  getClient(id: number): Promise<ClientDTO | null>;
  getClients(filter?: ClientFilterInput): Promise<ClientDTO[]>;
  searchClients(query: string): Promise<ClientDTO[]>;
  getSegments(): Promise<SegmentDTO[]>;
  getSegment(id: number): Promise<SegmentDTO | null>;
  getInteractionHistory(clientId: number): Promise<InteractionHistoryDTO[]>;
  createClient(input: {
    firstName: string;
    lastName: string;
    birthDate?: string | null;
    gender?: string | null;
    email?: string | null;
    phone?: string | null;
    segmentId?: number | null;
    status?: string;
  }): Promise<ClientDTO>;
  updateClient(
    id: number,
    input: {
      firstName?: string;
      lastName?: string;
      birthDate?: string | null;
      gender?: string | null;
      email?: string | null;
      phone?: string | null;
      segmentId?: number | null;
      status?: string;
    },
  ): Promise<ClientDTO>;
  deleteClient(id: number): Promise<boolean>;
}
