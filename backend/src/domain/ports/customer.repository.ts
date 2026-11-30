import { Customer } from '../models/customer';

export const CUSTOMER_REPOSITORY = 'CUSTOMER_REPOSITORY';

export interface CustomerRepository {
  findById(id: string): Promise<Customer | null>;
  findByEmail(email: string): Promise<Customer | null>;
  save(customer: Omit<Customer, 'id'> & { id?: string }): Promise<Customer>;
}
