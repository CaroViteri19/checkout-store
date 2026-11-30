import { Product } from '../models/product';

export const PRODUCT_REPOSITORY = 'PRODUCT_REPOSITORY';

export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findById(id: number): Promise<Product | null>;
  // Descuenta unidades solo si hay stock suficiente. Devuelve true si se pudo.
  decreaseStock(id: number, quantity: number): Promise<boolean>;
}
