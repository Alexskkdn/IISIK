import { IClientClient } from '../interfaces/IClientClient';
import {
  ClientDTO,
  SegmentDTO,
  InteractionHistoryDTO,
} from '@bank/shared';
import { clients, segments, interactionHistory } from './data';
import { AppError } from '@bank/shared';
import { logInfo } from '../../utils/logger';

export class MockClientClient implements IClientClient {
  async getClient(id: number): Promise<ClientDTO | null> {
    return clients.find((c) => c.id === id) ?? null;
  }

  async getClients(filter?: {
    segmentId?: number | null;
    status?: string | null;
    search?: string | null;
    sortBy?: string | null;
    sortOrder?: 'ASC' | 'DESC' | null;
    limit?: number | null;
    offset?: number | null;
  }): Promise<ClientDTO[]> {
    let result = [...clients];
    if (filter?.segmentId != null) {
      result = result.filter((c) => c.segment?.id === filter.segmentId);
    }
    if (filter?.status) {
      result = result.filter((c) => c.status === filter.status);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (c) =>
          c.firstName.toLowerCase().includes(q) ||
          c.lastName.toLowerCase().includes(q) ||
          (c.email ?? '').toLowerCase().includes(q),
      );
    }
    if (filter?.sortBy) {
      const asc = filter.sortOrder !== 'DESC';
      result.sort((a, b) => {
        const av = (a as any)[filter.sortBy!];
        const bv = (b as any)[filter.sortBy!];
        if (av == null && bv == null) return 0;
        if (av == null) return asc ? 1 : -1;
        if (bv == null) return asc ? -1 : 1;
        return av < bv ? (asc ? -1 : 1) : av > bv ? (asc ? 1 : -1) : 0;
      });
    }
    if (filter?.offset != null) result = result.slice(filter.offset);
    if (filter?.limit != null) result = result.slice(0, filter.limit);
    return result;
  }

  async searchClients(query: string): Promise<ClientDTO[]> {
    const q = query.toLowerCase();
    return clients.filter(
      (c) =>
        c.firstName.toLowerCase().includes(q) ||
        c.lastName.toLowerCase().includes(q) ||
        (c.email ?? '').toLowerCase().includes(q),
    );
  }

  async getSegments(): Promise<SegmentDTO[]> {
    return segments;
  }

  async getSegment(id: number): Promise<SegmentDTO | null> {
    return segments.find((s) => s.id === id) ?? null;
  }

  async getInteractionHistory(clientId: number): Promise<InteractionHistoryDTO[]> {
    return interactionHistory[clientId] ?? [];
  }

  async createClient(input: {
    firstName: string;
    lastName: string;
    birthDate?: string | null;
    gender?: string | null;
    email?: string | null;
    phone?: string | null;
    segmentId?: number | null;
    status?: string;
  }): Promise<ClientDTO> {
    if (input.segmentId != null && !segments.find((s) => s.id === input.segmentId)) {
      throw AppError.notFound('Segment', input.segmentId);
    }
    const segment = input.segmentId != null ? segments.find((s) => s.id === input.segmentId)! : null;
    const newClient: ClientDTO = {
      id: clients.length > 0 ? Math.max(...clients.map((c) => c.id)) + 1 : 1,
      firstName: input.firstName,
      lastName: input.lastName,
      birthDate: input.birthDate ?? null,
      gender: input.gender ?? null,
      email: input.email ?? null,
      phone: input.phone ?? null,
      segment,
      status: input.status ?? 'active',
    };
    clients.push(newClient);
    logInfo('client created', { clientId: newClient.id, email: newClient.email });
    return newClient;
  }

  async updateClient(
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
  ): Promise<ClientDTO> {
    const idx = clients.findIndex((c) => c.id === id);
    if (idx === -1) throw AppError.notFound('Client', id);
    const c = clients[idx];
    if (input.segmentId != null && !segments.find((s) => s.id === input.segmentId)) {
      throw AppError.notFound('Segment', input.segmentId);
    }
    const updated: ClientDTO = {
      ...c,
      firstName: input.firstName ?? c.firstName,
      lastName: input.lastName ?? c.lastName,
      birthDate: input.birthDate ?? c.birthDate,
      gender: input.gender ?? c.gender,
      email: input.email ?? c.email,
      phone: input.phone ?? c.phone,
      status: input.status ?? c.status,
      segment:
        input.segmentId != null
          ? segments.find((s) => s.id === input.segmentId)!
          : c.segment,
    };
    clients[idx] = updated;
    logInfo('client updated', { clientId: id });
    return updated;
  }

  async deleteClient(id: number): Promise<boolean> {
    const idx = clients.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    clients.splice(idx, 1);
    logInfo('client deleted', { clientId: id });
    return true;
  }
}
