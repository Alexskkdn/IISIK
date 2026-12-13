import { Forecast } from '../models/Forecast';
import { ForecastDTO } from '@bank/shared';

export class ForecastRepository {
  async findByOfferId(offerId: number): Promise<ForecastDTO | null> {
    const f = await Forecast.findOne({ where: { offerId }, order: [['id', 'DESC']] });
    return f ? { id: f.id, model: f.model, probability: f.probability, factors: f.factors } : null;
  }
}
