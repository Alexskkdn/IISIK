import { IProductClient } from '../interfaces/IProductClient';
import { ProductDTO, CategoryDTO } from '@bank/shared';
import { products, categories } from './data';
import { AppError } from '@bank/shared';

export class MockProductClient implements IProductClient {
  async getProduct(id: number): Promise<ProductDTO | null> {
    return products.find((p) => p.id === id) ?? null;
  }

  async getProducts(filter?: {
    categoryId?: number | null;
    status?: string | null;
    sortBy?: string | null;
    sortOrder?: 'ASC' | 'DESC' | null;
    limit?: number | null;
    offset?: number | null;
  }): Promise<ProductDTO[]> {
    let result = [...products];
    if (filter?.categoryId != null) {
      result = result.filter((p) => p.category.id === filter.categoryId);
    }
    if (filter?.status) result = result.filter((p) => p.status === filter.status);
    if (filter?.sortBy) {
      const direction = filter.sortOrder === 'DESC' ? -1 : 1;
      result.sort((a: any, b: any) => a[filter.sortBy!] < b[filter.sortBy!] ? -direction : a[filter.sortBy!] > b[filter.sortBy!] ? direction : 0);
    }
    const offset = Math.max(0, filter?.offset ?? 0);
    return result.slice(offset, filter?.limit != null ? offset + Math.max(0, filter.limit) : undefined);
  }

  async getCategories(): Promise<CategoryDTO[]> {
    return categories;
  }

  async getCategory(id: number): Promise<CategoryDTO | null> {
    return categories.find((category) => category.id === id) ?? null;
  }
  async createProduct(input: any): Promise<ProductDTO> {
    const category = await this.getCategory(input.categoryId);
    if (!category) throw AppError.notFound('Category', input.categoryId);
    const product: ProductDTO = { id: Math.max(0, ...products.map((p) => p.id)) + 1, name: input.name,
      description: input.description ?? null, baseRate: input.baseRate ?? null, terms: input.terms ?? null,
      category, status: input.status ?? 'active' };
    products.push(product); return product;
  }
  async updateProduct(id: number, input: any): Promise<ProductDTO> {
    const product = products.find((p) => p.id === id); if (!product) throw AppError.notFound('Product', id);
    if (input.categoryId != null) { const category = await this.getCategory(input.categoryId); if (!category) throw AppError.notFound('Category', input.categoryId); product.category = category; }
    Object.assign(product, { name: input.name ?? product.name, description: input.description ?? product.description,
      baseRate: input.baseRate ?? product.baseRate, terms: input.terms ?? product.terms, status: input.status ?? product.status });
    return product;
  }
  async deleteProduct(id: number): Promise<boolean> { const index = products.findIndex((p) => p.id === id); if (index < 0) return false; products.splice(index, 1); return true; }
}
