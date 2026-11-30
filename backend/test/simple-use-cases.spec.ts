import { GetCustomerUseCase } from '../src/application/get-customer.use-case';
import { GetDeliveryUseCase } from '../src/application/get-delivery.use-case';
import { GetProductsUseCase } from '../src/application/get-products.use-case';
import { mockRepositories, product } from './mocks';

describe('GetProductsUseCase', () => {
  const repos = mockRepositories();
  const useCase = new GetProductsUseCase(repos.products);

  it('lista los productos', async () => {
    repos.products.findAll.mockResolvedValue([product]);
    expect(await useCase.execute()).toEqual({ ok: true, value: [product] });
  });

  it('devuelve un producto', async () => {
    repos.products.findById.mockResolvedValue(product);
    expect(await useCase.findOne(1)).toEqual({ ok: true, value: product });
  });

  it('falla si el producto no existe', async () => {
    repos.products.findById.mockResolvedValue(null);
    const result = await useCase.findOne(99);
    expect(result.ok).toBe(false);
  });
});

describe('GetCustomerUseCase', () => {
  const repos = mockRepositories();
  const useCase = new GetCustomerUseCase(repos.customers);

  it('devuelve el cliente', async () => {
    const customer = { id: 'c-1', fullName: 'Ana', email: 'ana@mail.com', phone: '3001234567' };
    repos.customers.findById.mockResolvedValue(customer);
    expect(await useCase.execute('c-1')).toEqual({ ok: true, value: customer });
  });

  it('falla si no existe', async () => {
    repos.customers.findById.mockResolvedValue(null);
    expect((await useCase.execute('x')).ok).toBe(false);
  });
});

describe('GetDeliveryUseCase', () => {
  const repos = mockRepositories();
  const useCase = new GetDeliveryUseCase(repos.deliveries);
  const delivery = { id: 'd-1', transactionId: 'tx-1', status: 'PENDING' };

  it('devuelve la entrega por id', async () => {
    repos.deliveries.findById.mockResolvedValue(delivery);
    expect(await useCase.execute('d-1')).toEqual({ ok: true, value: delivery });
  });

  it('falla si la entrega no existe', async () => {
    repos.deliveries.findById.mockResolvedValue(null);
    expect((await useCase.execute('x')).ok).toBe(false);
  });

  it('devuelve la entrega por transacción', async () => {
    repos.deliveries.findByTransactionId.mockResolvedValue(delivery);
    expect(await useCase.findByTransaction('tx-1')).toEqual({ ok: true, value: delivery });
  });

  it('falla si la transacción no tiene entrega', async () => {
    repos.deliveries.findByTransactionId.mockResolvedValue(null);
    expect((await useCase.findByTransaction('x')).ok).toBe(false);
  });
});
