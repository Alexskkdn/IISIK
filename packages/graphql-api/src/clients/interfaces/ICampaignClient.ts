import {
  CampaignDTO,
  CampaignFilterInput,
  LaunchCampaignInput,
} from '@bank/shared';

export interface ICampaignClient {
  getCampaign(id: number): Promise<CampaignDTO | null>;
  getCampaigns(filter?: CampaignFilterInput): Promise<CampaignDTO[]>;
  createCampaign(input: {
    name: string;
    description?: string | null;
    startDate: string;
    endDate: string;
    budget?: number | null;
    segmentId: number;
    createdBy: number;
  }): Promise<CampaignDTO>;
  launchCampaign(input: LaunchCampaignInput): Promise<CampaignDTO>;
  updateCampaign(id: number, input: { name?: string; description?: string | null; status?: string; budget?: number | null }): Promise<CampaignDTO>;
  deleteCampaign(id: number): Promise<boolean>;
}
