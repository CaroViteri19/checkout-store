import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Transaction, TransactionStatus } from '../../../domain/models/transaction';

@Entity('transactions')
export class TransactionEntity implements Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  reference: string;

  @Column({ name: 'product_id', type: 'int' })
  productId: number;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId: string;

  @Column('int')
  quantity: number;

  @Column({ name: 'product_amount', type: 'int' })
  productAmount: number;

  @Column({ name: 'base_fee', type: 'int' })
  baseFee: number;

  @Column({ name: 'delivery_fee', type: 'int' })
  deliveryFee: number;

  @Column('int')
  total: number;

  @Column({ type: 'varchar', default: 'PENDING' })
  status: TransactionStatus;

  @Column({ name: 'external_id', type: 'varchar', nullable: true })
  externalId: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
