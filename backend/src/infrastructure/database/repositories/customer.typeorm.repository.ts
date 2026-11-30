import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../../../domain/models/customer';
import { CustomerRepository } from '../../../domain/ports/customer.repository';
import { CustomerEntity } from '../entities/customer.entity';

@Injectable()
export class CustomerTypeormRepository implements CustomerRepository {
  constructor(@InjectRepository(CustomerEntity) private readonly repo: Repository<CustomerEntity>) {}

  findById(id: string): Promise<Customer | null> {
    return this.repo.findOneBy({ id });
  }

  findByEmail(email: string): Promise<Customer | null> {
    return this.repo.findOneBy({ email });
  }

  save(customer: Omit<Customer, 'id'> & { id?: string }): Promise<Customer> {
    return this.repo.save(customer);
  }
}
