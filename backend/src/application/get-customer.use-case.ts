import { Inject, Injectable } from '@nestjs/common';
import { Customer } from '../domain/models/customer';
import { CUSTOMER_REPOSITORY, CustomerRepository } from '../domain/ports/customer.repository';
import { Result, fail, ok } from '../shared/result';

@Injectable()
export class GetCustomerUseCase {
  constructor(@Inject(CUSTOMER_REPOSITORY) private readonly customers: CustomerRepository) {}

  async execute(id: string): Promise<Result<Customer>> {
    const customer = await this.customers.findById(id);
    if (!customer) {
      return fail('NOT_FOUND', 'Cliente no encontrado');
    }
    return ok(customer);
  }
}
