export interface CategoryDTO {
  id: number;
  name: string;
  description: string | null;
}

export interface ProductDTO {
  id: number;
  name: string;
  description: string | null;
  baseRate: number | null;
  terms: string | null;
  category: CategoryDTO;
  status: string;
}
