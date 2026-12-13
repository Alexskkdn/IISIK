export interface CampaignDTO {
  id: number;
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
  budget: number | null;
  status: string;
  segmentId: number | null;
  createdBy?: number | null;
}
