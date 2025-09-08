import { Generated } from 'kysely';

export interface ProductsTable {
  id: Generated<string>;
  name: string;
  description: string | null;
  type: string | null;
  price: string;
  created_at: Generated<Date>;
}

export interface DB {
  products: ProductsTable;
}
