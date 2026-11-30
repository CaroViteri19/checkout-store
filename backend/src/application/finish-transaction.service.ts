import { Inject, Injectable } from '@nestjs/common';
import { Transaction, TransactionStatus } from '../domain/models/transaction';
import { DELIVERY_REPOSITORY, DeliveryRepository } from '../domain/ports/delivery.repository';
import { PRODUCT_REPOSITORY, ProductRepository } from '../domain/ports/product.repository';
import { TRANSACTION_REPOSITORY, TransactionRepository } from '../domain/ports/transaction.repository';

// Cierra una transacción cuando el proveedor de pagos ya dio un resultado final:
// 1. Guarda el estado final
// 2. Si fue aprobada: descuenta el stock y asigna la entrega
// 3. Si no fue aprobada: cancela la entrega
@Injectable()
export class FinishTransactionService {
  constructor(
    @Inject(TRANSACTION_REPOSITORY) private readonly transactions: TransactionRepository,
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository,
    @Inject(DELIVERY_REPOSITORY) private readonly deliveries: DeliveryRepository,
  ) {}

  async finish(transaction: Transaction, status: TransactionStatus): Promise<Transaction> {
    const updated = await this.transactions.update(transaction.id, { status });
    const delivery = await this.deliveries.findByTransactionId(transaction.id);

    if (status === 'APPROVED') {
      const stockUpdated = await this.products.decreaseStock(
        transaction.productId,
        transaction.quantity,
      );
      if (delivery) {
        await this.deliveries.updateStatus(delivery.id, stockUpdated ? 'ASSIGNED' : 'CANCELLED');
      }
    } else if (delivery) {
      await this.deliveries.updateStatus(delivery.id, 'CANCELLED');
    }

    return updated;
  }
}
