import { Transaction, TransactionStatus } from '../models/transaction';

export const TRANSACTION_REPOSITORY = 'TRANSACTION_REPOSITORY';

export interface TransactionRepository {
  findById(id: string): Promise<Transaction | null>;
  create(transaction: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction>;
  update(
    id: string,
    changes: { status?: TransactionStatus; externalId?: string | null },
  ): Promise<Transaction>;
}
