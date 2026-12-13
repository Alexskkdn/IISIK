import { Op } from 'sequelize';
import { ProductStats } from '../models/ProductStats';
import { ProductStatsDTO } from '@bank/shared';

function toDTO(s: ProductStats): ProductStatsDTO {
  return {
    productId: s.productId,
    totalOffers: s.totalOffers,
    acceptedCount: s.acceptedCount,
    conversionRate: s.conversionRate,
    calculatedAt: s.calculatedAt.toISOString(),
  };
}

export class ProductStatsRepository {
  async findByProductId(productId: number): Promise<ProductStatsDTO | null> {
    const s = await ProductStats.findOne({ where: { productId }, order: [['calculatedAt', 'DESC']] });
    return s ? toDTO(s) : null;
  }

  async findByPeriod(start: Date, end: Date): Promise<ProductStatsDTO[]> {
    const rows = await ProductStats.findAll({
      where: { calculatedAt: { [Op.between]: [start, end] } },
      order: [['calculatedAt', 'ASC']],
    });
    return rows.map(toDTO);
  }
}
