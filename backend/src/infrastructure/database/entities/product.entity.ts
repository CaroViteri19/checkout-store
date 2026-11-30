import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from '../../../domain/models/product';

@Entity('products')
export class ProductEntity implements Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column('int')
  price: number;

  @Column('int')
  stock: number;

  @Column({ name: 'image_url' })
  imageUrl: string;
}
