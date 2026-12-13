import { ProductDTO, CategoryDTO } from '@bank/shared';

export interface IProductClient {
  getProduct(id: number): Promise<ProductDTO | null>;
  getProducts(filter?: {
    categoryId?: number | null;
    status?: string | null;
    sortBy?: string | null;
    sortOrder?: 'ASC' | 'DESC' | null;
    limit?: number | null;
    offset?: number | null;
  }): Promise<ProductDTO[]>;
  getCategories(): Promise<CategoryDTO[]>;
  getCategory(id: number): Promise<CategoryDTO | null>;
  createProduct(input: { categoryId: number; name: string; description?: string | null; baseRate?: number | null; terms?: string | null; status?: string }): Promise<ProductDTO>;
  updateProduct(id: number, input: { categoryId?: number; name?: string; description?: string | null; baseRate?: number | null; terms?: string | null; status?: string }): Promise<ProductDTO>;
  deleteProduct(id: number): Promise<boolean>;
}
