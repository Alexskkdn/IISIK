import { Category } from '../models/Category';
import { CategoryDTO } from '@bank/shared';

export class CategoryRepository {
  async findAll(): Promise<CategoryDTO[]> {
    const rows = await Category.findAll({ order: [['id', 'ASC']] });
    return rows.map((c) => ({ id: c.id, name: c.name, description: c.description }));
  }

  async findById(id: number): Promise<CategoryDTO | null> {
    const c = await Category.findByPk(id);
    return c ? { id: c.id, name: c.name, description: c.description } : null;
  }
}
