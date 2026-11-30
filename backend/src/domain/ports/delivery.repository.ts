import { Delivery, DeliveryStatus } from '../models/delivery';

export const DELIVERY_REPOSITORY = 'DELIVERY_REPOSITORY';

export interface DeliveryRepository {
  findById(id: string): Promise<Delivery | null>;
  findByTransactionId(transactionId: string): Promise<Delivery | null>;
  create(delivery: Omit<Delivery, 'id'>): Promise<Delivery>;
  updateStatus(id: string, status: DeliveryStatus): Promise<void>;
}
