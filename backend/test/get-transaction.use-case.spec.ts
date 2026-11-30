import { GetTransactionUseCase } from '../src/application/get-transaction.use-case';
import { mockRepositories, transaction } from './mocks';

describe('GetTransactionUseCase', () => {
  let repos: ReturnType<typeof mockRepositories>;
  let finisher: { finish: jest.Mock };
  let useCase: GetTransactionUseCase;

  beforeEach(() => {
    repos = mockRepositories();
    finisher = { finish: jest.fn() };
    useCase = new GetTransactionUseCase(repos.transactions, repos.gateway, finisher as any);
  });

  it('falla si no existe', async () => {
    repos.transactions.findById.mockResolvedValue(null);
    expect((await useCase.execute('x')).ok).toBe(false);
  });

  it('si ya tiene estado final no consulta al proveedor', async () => {
    const approved = { ...transaction, status: 'APPROVED' };
    repos.transactions.findById.mockResolvedValue(approved);

    expect(await useCase.execute('tx-1')).toEqual({ ok: true, value: approved });
    expect(repos.gateway.getPayment).not.toHaveBeenCalled();
  });

  it('si el proveedor sigue en PENDING la devuelve igual', async () => {
    repos.transactions.findById.mockResolvedValue(transaction);
    repos.gateway.getPayment.mockResolvedValue({ id: 'ext-1', status: 'PENDING' });

    expect(await useCase.execute('tx-1')).toEqual({ ok: true, value: transaction });
    expect(finisher.finish).not.toHaveBeenCalled();
  });

  it('si el proveedor ya respondió, cierra la transacción', async () => {
    repos.transactions.findById.mockResolvedValue(transaction);
    repos.gateway.getPayment.mockResolvedValue({ id: 'ext-1', status: 'DECLINED' });
    finisher.finish.mockResolvedValue({ ...transaction, status: 'DECLINED' });

    const result = await useCase.execute('tx-1');

    expect(finisher.finish).toHaveBeenCalledWith(transaction, 'DECLINED');
    expect(result.ok && result.value.status).toBe('DECLINED');
  });

  it('si el proveedor falla, devuelve la transacción como está', async () => {
    repos.transactions.findById.mockResolvedValue(transaction);
    repos.gateway.getPayment.mockRejectedValue(new Error('caído'));

    expect(await useCase.execute('tx-1')).toEqual({ ok: true, value: transaction });
  });
});
