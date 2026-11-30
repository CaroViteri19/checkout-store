import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetCustomerUseCase } from '../../application/get-customer.use-case';
import { toHttp } from './to-http';

@Controller('customers')
export class CustomersController {
  constructor(private readonly getCustomer: GetCustomerUseCase) {}

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return toHttp(await this.getCustomer.execute(id));
  }
}
