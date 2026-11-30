import { Inject, Injectable } from '@nestjs/common';
import { Transaction } from '../domain/models/transaction';
import { PAYMENT_GATEWAY, PaymentGateway } from '../domain/ports/payment.gateway';
import { TRANSACTION_REPOSITORY, TransactionRepository } from '../domain/ports/transaction.repository';
import { Result, fail, ok } from '../shared/result';
import { FinishTransactionService } from './finish-transaction.service';

@Injectable()
export class GetTransactionUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY) private readonly transactions: TransactionRepository,
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
    private readonly finisher: FinishTransactionService,
  ) {}

  // Devuelve la transacción. Si sigue en PENDING, consulta al proveedor
  // por si ya tiene un resultado final.
  async execute(id: string): Promise<Result<Transaction>> {
    const transaction = await this.transactions.findById(id);
    if (!transaction) {
      return fail('NOT_FOUND', 'Transacción no encontrada');
    }
    if (transaction.status !== 'PENDING' || !transaction.externalId) {
      return ok(transaction);
    }

    try {
      const payment = await this.gateway.getPayment(transaction.externalId);
      if (payment.status === 'PENDING') {
        return ok(transaction);
      }
      return ok(await this.finisher.finish(transaction, payment.status));
    } catch {
      // Si no se pudo consultar, se devuelve como está y el cliente vuelve a preguntar.
      return ok(transaction);
    }
  }
}
