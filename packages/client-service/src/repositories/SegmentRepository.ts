import { Segment } from '../models/Segment';
import { SegmentDTO } from '@bank/shared';

function map(s: Segment): SegmentDTO {
  return { id: s.id, name: s.name, description: s.description, criteria: s.criteria };
}

export class SegmentRepository {
  async findAll(): Promise<SegmentDTO[]> {
    const rows = await Segment.findAll({ order: [['id', 'ASC']] });
    return rows.map(map);
  }

  async findById(id: number): Promise<SegmentDTO | null> {
    const s = await Segment.findByPk(id);
    return s ? map(s) : null;
  }
}
