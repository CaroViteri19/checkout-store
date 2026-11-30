import { Inject, Injectable } from '@nestjs/common';
import { Delivery } from '../domain/models/delivery';
import { DELIVERY_REPOSITORY, DeliveryRepository } from '../domain/ports/delivery.repository';
import { Result, fail, ok } from '../shared/result';

@Injectable()
export class GetDeliveryUseCase {
  constructor(@Inject(DELIVERY_REPOSITORY) private readonly deliveries: DeliveryRepository) {}

  async execute(id: string): Promise<Result<Delivery>> {
    const delivery = await this.deliveries.findById(id);
    if (!delivery) {
      return fail('NOT_FOUND', 'Entrega no encontrada');
    }
    return ok(delivery);
  }

  async findByTransaction(transactionId: string): Promise<Result<Delivery>> {
    const delivery = await this.deliveries.findByTransactionId(transactionId);
    if (!delivery) {
      return fail('NOT_FOUND', 'Entrega no encontrada');
    }
    return ok(delivery);
  }
}
