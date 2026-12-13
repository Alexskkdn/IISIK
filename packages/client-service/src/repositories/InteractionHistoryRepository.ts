import { InteractionHistory } from '../models/InteractionHistory';
import { InteractionHistoryDTO } from '@bank/shared';

export class InteractionHistoryRepository {
  async findByClientId(clientId: number): Promise<InteractionHistoryDTO[]> {
    const rows = await InteractionHistory.findAll({
      where: { clientId },
      order: [['interactionDate', 'DESC']],
    });
    return rows.map((r) => ({
      id: r.id,
      interactionType: r.interactionType,
      interactionDate: r.interactionDate.toISOString(),
      result: r.result,
    }));
  }
}
