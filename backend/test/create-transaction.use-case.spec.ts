import {
  CreateTransactionInput,
  CreateTransactionUseCase,
} from '../src/application/create-transaction.use-case';
import { mockRepositories, product, transaction } from './mocks';

describe('CreateTransactionUseCase', () => {
  let repos: ReturnType<typeof mockRepositories>;
  let finisher: { finish: jest.Mock };
  let useCase: CreateTransactionUseCase;

  const input: CreateTransactionInput = {
    productId: 1,
    quantity: 1,
    customer: { fullName: 'Ana Pérez', email: 'ana@mail.com', phone: '3001234567' },
    delivery: { address: 'Calle 1 # 2-3', city: 'Bogotá' },
    cardToken: 'tok_test',
    installments: 1,
  };

  beforeEach(() => {
    repos = mockRepositories();
    finisher = { finish: jest.fn() };
    useCase = new CreateTransactionUseCase(
      repos.products,
      repos.customers,
      repos.transactions,
      repos.deliveries,
      repos.gateway,
      finisher as any,
    );
    repos.products.findById.mockResolvedValue(product);
    repos.customers.findByEmail.mockResolvedValue(null);
    repos.customers.save.mockResolvedValue({ id: 'c-1', ...input.customer });
    repos.transactions.create.mockResolvedValue({ ...transaction, externalId: null });
    repos.transactions.update.mockResolvedValue(transaction);
  });

  it('falla si el producto no existe', async () => {
    repos.products.findById.mockResolvedValue(null);
    const result = await useCase.execute(input);
    expect(result).toEqual({
      ok: false,
      error: { code: 'NOT_FOUND', message: 'Producto no encontrado' },
    });
  });

  it('falla si no hay stock suficiente', async () => {
    const result = await useCase.execute({ ...input, quantity: 10 });
    expect(result.ok).toBe(false);
    expect(repos.transactions.create).not.toHaveBeenCalled();
  });

  it('crea la transacción en PENDING y envía el pago', async () => {
    repos.gateway.createPayment.mockResolvedValue({ id: 'ext-1', status: 'PENDING' });

    const result = await useCase.execute(input);

    expect(result).toEqual({ ok: true, value: transaction });
    expect(repos.transactions.create).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'PENDING', total: 113000 }),
    );
    expect(repos.deliveries.create).toHaveBeenCalledWith(
      expect.objectContaining({ city: 'Bogotá', status: 'PENDING' }),
    );
    expect(repos.gateway.createPayment).toHaveBeenCalledWith(
      expect.objectContaining({ amountInCents: 11300000, cardToken: 'tok_test' }),
    );
    expect(repos.transactions.update).toHaveBeenCalledWith('tx-1', { externalId: 'ext-1' });
  });

  it('reutiliza el cliente si ya existe por correo', async () => {
    repos.customers.findByEmail.mockResolvedValue({ id: 'c-9' });
    repos.gateway.createPayment.mockResolvedValue({ id: 'ext-1', status: 'PENDING' });

    await useCase.execute(input);

    expect(repos.customers.save).toHaveBeenCalledWith({ ...input.customer, id: 'c-9' });
  });

  it('cierra la transacción si el proveedor ya trae resultado final', async () => {
    repos.gateway.createPayment.mockResolvedValue({ id: 'ext-1', status: 'APPROVED' });
    finisher.finish.mockResolvedValue({ ...transaction, status: 'APPROVED' });

    const result = await useCase.execute(input);

    expect(finisher.finish).toHaveBeenCalledWith(transaction, 'APPROVED');
    expect(result.ok && result.value.status).toBe('APPROVED');
  });

  it('marca ERROR si el proveedor falla', async () => {
    repos.gateway.createPayment.mockRejectedValue(new Error('caído'));
    finisher.finish.mockResolvedValue({ ...transaction, status: 'ERROR' });

    const result = await useCase.execute(input);

    expect(finisher.finish).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'tx-1' }),
      'ERROR',
    );
    expect(result.ok && result.value.status).toBe('ERROR');
  });
});
