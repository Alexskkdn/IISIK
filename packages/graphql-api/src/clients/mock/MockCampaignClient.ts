import { ICampaignClient } from '../interfaces/ICampaignClient';
import { CampaignDTO } from '@bank/shared';
import { campaigns, clients as clientList, segments } from './data';
import { AppError } from '@bank/shared';
import { logInfo } from '../../utils/logger';
import { publishEvent } from '../../utils/kafka';

export class MockCampaignClient implements ICampaignClient {
  async getCampaign(id: number): Promise<CampaignDTO | null> {
    return campaigns.find((c) => c.id === id) ?? null;
  }

  async getCampaigns(filter?: {
    status?: string | null;
    segmentId?: number | null;
    sortBy?: string | null;
    sortOrder?: 'ASC' | 'DESC' | null;
    limit?: number | null;
    offset?: number | null;
  }): Promise<CampaignDTO[]> {
    let result = [...campaigns];
    if (filter?.status) result = result.filter((c) => c.status === filter.status);
    if (filter?.segmentId != null) {
      result = result.filter((c) => c.segmentId === filter.segmentId);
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

  async createCampaign(input: {
    name: string;
    description?: string | null;
    startDate: string;
    endDate: string;
    budget?: number | null;
    segmentId: number;
    createdBy: number;
  }): Promise<CampaignDTO> {
    if (!segments.find((s) => s.id === input.segmentId)) {
      throw AppError.notFound('Segment', input.segmentId);
    }
    if (!clientList.find((u) => u.id === input.createdBy)) {
      throw AppError.notFound('User', input.createdBy);
    }
    const newCampaign: CampaignDTO = {
      id: campaigns.length > 0 ? Math.max(...campaigns.map((c) => c.id)) + 1 : 1,
      name: input.name,
      description: input.description ?? null,
      startDate: input.startDate,
      endDate: input.endDate,
      budget: input.budget ?? null,
      status: 'draft',
      segmentId: input.segmentId,
      createdBy: input.createdBy,
    };
    campaigns.push(newCampaign);
    logInfo('campaign created', { campaignId: newCampaign.id, status: newCampaign.status });
    await publishEvent('campaigns.events', 'CampaignCreated', {
      campaignId: newCampaign.id,
      name: newCampaign.name,
      status: newCampaign.status,
      createdBy: newCampaign.createdBy,
    });
    return newCampaign;
  }

  async updateCampaign(id: number, input: any): Promise<CampaignDTO> {
    const campaign = campaigns.find((item) => item.id === id); if (!campaign) throw AppError.notFound('Campaign', id);
    Object.assign(campaign, { name: input.name ?? campaign.name, description: input.description ?? campaign.description,
      status: input.status ?? campaign.status, budget: input.budget ?? campaign.budget });
    return campaign;
  }
  async deleteCampaign(id: number): Promise<boolean> { const index = campaigns.findIndex((item) => item.id === id); if (index < 0) return false; campaigns.splice(index, 1); return true; }

  async launchCampaign(input: { campaignId: number }): Promise<CampaignDTO> {
    const c = campaigns.find((x) => x.id === input.campaignId);
    if (!c) throw AppError.notFound('Campaign', input.campaignId);
    if (c.status !== 'draft') {
      throw AppError.businessRule('Кампанию можно запустить только из статуса draft', {
        campaignId: c.id,
        currentStatus: c.status,
      });
    }
    c.status = 'active';
    logInfo('campaign launched', { campaignId: c.id });
    await publishEvent('campaigns.events', 'CampaignLaunched', { campaignId: c.id });
    return c;
  }
}
