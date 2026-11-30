import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionStatus } from '../../../domain/models/transaction';
import { TransactionRepository } from '../../../domain/ports/transaction.repository';
import { TransactionEntity } from '../entities/transaction.entity';

@Injectable()
export class TransactionTypeormRepository implements TransactionRepository {
  constructor(
    @InjectRepository(TransactionEntity) private readonly repo: Repository<TransactionEntity>,
  ) {}

  findById(id: string): Promise<Transaction | null> {
    return this.repo.findOneBy({ id });
  }

  create(transaction: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction> {
    return this.repo.save(transaction);
  }

  async update(
    id: string,
    changes: { status?: TransactionStatus; externalId?: string | null },
  ): Promise<Transaction> {
    await this.repo.update({ id }, changes);
    return this.repo.findOneByOrFail({ id });
  }
}
