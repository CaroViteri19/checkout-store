import { Inject, Injectable } from '@nestjs/common';
import { Product } from '../domain/models/product';
import { PRODUCT_REPOSITORY, ProductRepository } from '../domain/ports/product.repository';
import { Result, fail, ok } from '../shared/result';

@Injectable()
export class GetProductsUseCase {
  constructor(@Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository) {}

  // Lista todos los productos con su stock.
  async execute(): Promise<Result<Product[]>> {
    return ok(await this.products.findAll());
  }

  // Busca un producto por id.
  async findOne(id: number): Promise<Result<Product>> {
    const product = await this.products.findById(id);
    if (!product) {
      return fail('NOT_FOUND', 'Producto no encontrado');
    }
    return ok(product);
  }
}
