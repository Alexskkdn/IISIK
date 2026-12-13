import { Op } from 'sequelize';
import { CampaignStats } from '../models/CampaignStats';
import { CampaignStatsDTO } from '@bank/shared';

function toDTO(s: CampaignStats): CampaignStatsDTO {
  return {
    campaignId: s.campaignId,
    totalOffers: s.totalOffers,
    totalResponses: s.totalResponses,
    acceptedCount: s.acceptedCount,
    rejectedCount: s.rejectedCount,
    conversionRate: s.conversionRate,
    roi: s.roi,
    calculatedAt: s.calculatedAt.toISOString(),
  };
}

export class CampaignStatsRepository {
  async findByCampaignId(campaignId: number): Promise<CampaignStatsDTO | null> {
    const s = await CampaignStats.findOne({ where: { campaignId }, order: [['calculatedAt', 'DESC']] });
    return s ? toDTO(s) : null;
  }

  async findByPeriod(start: Date, end: Date): Promise<CampaignStatsDTO[]> {
    const rows = await CampaignStats.findAll({
      where: { calculatedAt: { [Op.between]: [start, end] } },
      order: [['calculatedAt', 'ASC']],
    });
    return rows.map(toDTO);
  }
}
