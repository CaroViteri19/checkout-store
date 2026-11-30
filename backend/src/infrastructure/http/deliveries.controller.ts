import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetDeliveryUseCase } from '../../application/get-delivery.use-case';
import { toHttp } from './to-http';

@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly getDelivery: GetDeliveryUseCase) {}

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return toHttp(await this.getDelivery.execute(id));
  }
}
