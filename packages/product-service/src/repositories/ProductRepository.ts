import { Product } from '../models/Product';
import { Category } from '../models/Category';
import { ProductDTO } from '@bank/shared';

function toDTO(p: Product): ProductDTO {
  const cat = (p as any).category as Category | undefined;
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    baseRate: p.baseRate,
    terms: p.terms,
    category: cat
      ? { id: cat.id, name: cat.name, description: cat.description }
      : { id: p.categoryId, name: 'unknown', description: null },
    status: p.status,
  };
}

const include = [{ model: Category, as: 'category' }];

export class ProductRepository {
  async findById(id: number): Promise<ProductDTO | null> {
    const p = await Product.findByPk(id, { include });
    return p ? toDTO(p) : null;
  }

  async findAll(filter: { categoryId?: number; status?: string }): Promise<ProductDTO[]> {
    const where: Record<string, unknown> = {};
    if (filter.categoryId) where.categoryId = filter.categoryId;
    if (filter.status) where.status = filter.status;
    const rows = await Product.findAll({ where, include, order: [['id', 'ASC']] });
    return rows.map(toDTO);
  }

  async create(input: any): Promise<ProductDTO> {
    const row = await Product.create({ categoryId: input.categoryId, name: input.name, description: input.description ?? null,
      baseRate: input.baseRate ?? null, terms: input.terms ?? null, status: input.status ?? 'active' });
    const created = await this.findById(row.id);
    if (!created) throw new Error('Created product could not be loaded');
    return created;
  }

  async update(id: number, input: any): Promise<ProductDTO | null> {
    const row = await Product.findByPk(id);
    if (!row) return null;
    await row.update({ categoryId: input.categoryId ?? row.categoryId, name: input.name ?? row.name,
      description: input.description ?? row.description, baseRate: input.baseRate ?? row.baseRate,
      terms: input.terms ?? row.terms, status: input.status ?? row.status });
    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> { return (await Product.destroy({ where: { id } })) > 0; }

  async findByCategoryId(categoryId: number): Promise<ProductDTO[]> {
    return this.findAll({ categoryId });
  }
}
