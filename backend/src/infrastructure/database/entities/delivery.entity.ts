import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Delivery, DeliveryStatus } from '../../../domain/models/delivery';

@Entity('deliveries')
export class DeliveryEntity implements Delivery {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'transaction_id', type: 'uuid' })
  transactionId: string;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId: string;

  @Column({ name: 'product_id', type: 'int' })
  productId: number;

  @Column('int')
  quantity: number;

  @Column()
  address: string;

  @Column()
  city: string;

  @Column({ type: 'varchar', default: 'PENDING' })
  status: DeliveryStatus;
}
