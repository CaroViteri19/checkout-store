import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Delivery, DeliveryStatus } from '../../../domain/models/delivery';
import { DeliveryRepository } from '../../../domain/ports/delivery.repository';
import { DeliveryEntity } from '../entities/delivery.entity';

@Injectable()
export class DeliveryTypeormRepository implements DeliveryRepository {
  constructor(@InjectRepository(DeliveryEntity) private readonly repo: Repository<DeliveryEntity>) {}

  findById(id: string): Promise<Delivery | null> {
    return this.repo.findOneBy({ id });
  }

  findByTransactionId(transactionId: string): Promise<Delivery | null> {
    return this.repo.findOneBy({ transactionId });
  }

  create(delivery: Omit<Delivery, 'id'>): Promise<Delivery> {
    return this.repo.save(delivery);
  }

  async updateStatus(id: string, status: DeliveryStatus): Promise<void> {
    await this.repo.update({ id }, { status });
  }
}
