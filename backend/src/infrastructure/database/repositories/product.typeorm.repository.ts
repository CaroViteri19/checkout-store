import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../../domain/models/product';
import { ProductRepository } from '../../../domain/ports/product.repository';
import { ProductEntity } from '../entities/product.entity';

@Injectable()
export class ProductTypeormRepository implements ProductRepository {
  constructor(@InjectRepository(ProductEntity) private readonly repo: Repository<ProductEntity>) {}

  findAll(): Promise<Product[]> {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  findById(id: number): Promise<Product | null> {
    return this.repo.findOneBy({ id });
  }

  // Se descuenta en una sola consulta y solo si alcanza el stock,
  // así dos compras al tiempo no dejan el stock en negativo.
  async decreaseStock(id: number, quantity: number): Promise<boolean> {
    const result = await this.repo
      .createQueryBuilder()
      .update(ProductEntity)
      .set({ stock: () => 'stock - :quantity' })
      .where('id = :id AND stock >= :quantity', { id, quantity })
      .execute();
    return (result.affected ?? 0) > 0;
  }
}
