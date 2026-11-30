import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Customer } from '../../../domain/models/customer';

@Entity('customers')
export class CustomerEntity implements Customer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'full_name' })
  fullName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  phone: string;
}
