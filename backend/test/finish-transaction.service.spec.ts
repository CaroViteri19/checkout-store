import { FinishTransactionService } from '../src/application/finish-transaction.service';
import { mockRepositories, transaction } from './mocks';

describe('FinishTransactionService', () => {
  let repos: ReturnType<typeof mockRepositories>;
  let service: FinishTransactionService;

  beforeEach(() => {
    repos = mockRepositories();
    service = new FinishTransactionService(repos.transactions, repos.products, repos.deliveries);
    repos.transactions.update.mockImplementation(async (_id, changes) => ({
      ...transaction,
      ...changes,
    }));
    repos.deliveries.findByTransactionId.mockResolvedValue({ id: 'd-1' });
  });

  it('aprobada: descuenta stock y asigna la entrega', async () => {
    repos.products.decreaseStock.mockResolvedValue(true);

    const result = await service.finish(transaction, 'APPROVED');

    expect(result.status).toBe('APPROVED');
    expect(repos.products.decreaseStock).toHaveBeenCalledWith(1, 1);
    expect(repos.deliveries.updateStatus).toHaveBeenCalledWith('d-1', 'ASSIGNED');
  });

  it('aprobada sin stock: cancela la entrega', async () => {
    repos.products.decreaseStock.mockResolvedValue(false);

    await service.finish(transaction, 'APPROVED');

    expect(repos.deliveries.updateStatus).toHaveBeenCalledWith('d-1', 'CANCELLED');
  });

  it('rechazada: no toca el stock y cancela la entrega', async () => {
    await service.finish(transaction, 'DECLINED');

    expect(repos.products.decreaseStock).not.toHaveBeenCalled();
    expect(repos.deliveries.updateStatus).toHaveBeenCalledWith('d-1', 'CANCELLED');
  });

  it('sin entrega registrada no falla', async () => {
    repos.deliveries.findByTransactionId.mockResolvedValue(null);
    repos.products.decreaseStock.mockResolvedValue(true);

    await service.finish(transaction, 'APPROVED');
    await service.finish(transaction, 'ERROR');

    expect(repos.deliveries.updateStatus).not.toHaveBeenCalled();
  });
});
