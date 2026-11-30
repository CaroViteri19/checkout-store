import { CustomerTypeormRepository } from '../src/infrastructure/database/repositories/customer.typeorm.repository';
import { DeliveryTypeormRepository } from '../src/infrastructure/database/repositories/delivery.typeorm.repository';
import { ProductTypeormRepository } from '../src/infrastructure/database/repositories/product.typeorm.repository';
import { TransactionTypeormRepository } from '../src/infrastructure/database/repositories/transaction.typeorm.repository';
import { SEED_PRODUCTS, seedProducts } from '../src/infrastructure/database/seed';

// Repositorio de TypeORM falso
function fakeRepo() {
  return {
    find: jest.fn(),
    findOneBy: jest.fn(),
    findOneByOrFail: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
    createQueryBuilder: jest.fn(),
  };
}

describe('ProductTypeormRepository', () => {
  it('busca todos y por id', async () => {
    const repo = fakeRepo();
    const products = new ProductTypeormRepository(repo as any);

    await products.findAll();
    await products.findById(1);

    expect(repo.find).toHaveBeenCalledWith({ order: { id: 'ASC' } });
    expect(repo.findOneBy).toHaveBeenCalledWith({ id: 1 });
  });

  it('descuenta stock y dice si lo logró', async () => {
    const repo = fakeRepo();
    const builder: any = {};
    builder.update = jest.fn(() => builder);
    builder.set = jest.fn(() => builder);
    builder.where = jest.fn(() => builder);
    builder.execute = jest.fn().mockResolvedValueOnce({ affected: 1 }).mockResolvedValueOnce({});
    repo.createQueryBuilder.mockReturnValue(builder);
    const products = new ProductTypeormRepository(repo as any);

    expect(await products.decreaseStock(1, 2)).toBe(true);
    expect(await products.decreaseStock(1, 2)).toBe(false);
    expect(builder.where).toHaveBeenCalledWith('id = :id AND stock >= :quantity', {
      id: 1,
      quantity: 2,
    });
  });
});

describe('CustomerTypeormRepository', () => {
  it('busca y guarda clientes', async () => {
    const repo = fakeRepo();
    const customers = new CustomerTypeormRepository(repo as any);
    const data = { fullName: 'Ana', email: 'ana@mail.com', phone: '300' };

    await customers.findById('c-1');
    await customers.findByEmail('ana@mail.com');
    await customers.save(data);

    expect(repo.findOneBy).toHaveBeenCalledWith({ id: 'c-1' });
    expect(repo.findOneBy).toHaveBeenCalledWith({ email: 'ana@mail.com' });
    expect(repo.save).toHaveBeenCalledWith(data);
  });
});

describe('TransactionTypeormRepository', () => {
  it('busca, crea y actualiza transacciones', async () => {
    const repo = fakeRepo();
    repo.findOneByOrFail.mockResolvedValue({ id: 'tx-1', status: 'APPROVED' });
    const transactions = new TransactionTypeormRepository(repo as any);

    await transactions.findById('tx-1');
    await transactions.create({ reference: 'TX-1' } as any);
    const updated = await transactions.update('tx-1', { status: 'APPROVED' });

    expect(repo.findOneBy).toHaveBeenCalledWith({ id: 'tx-1' });
    expect(repo.save).toHaveBeenCalledWith({ reference: 'TX-1' });
    expect(repo.update).toHaveBeenCalledWith({ id: 'tx-1' }, { status: 'APPROVED' });
    expect(updated.status).toBe('APPROVED');
  });
});

describe('DeliveryTypeormRepository', () => {
  it('busca, crea y actualiza entregas', async () => {
    const repo = fakeRepo();
    const deliveries = new DeliveryTypeormRepository(repo as any);

    await deliveries.findById('d-1');
    await deliveries.findByTransactionId('tx-1');
    await deliveries.create({ city: 'Cali' } as any);
    await deliveries.updateStatus('d-1', 'ASSIGNED');

    expect(repo.findOneBy).toHaveBeenCalledWith({ id: 'd-1' });
    expect(repo.findOneBy).toHaveBeenCalledWith({ transactionId: 'tx-1' });
    expect(repo.save).toHaveBeenCalledWith({ city: 'Cali' });
    expect(repo.update).toHaveBeenCalledWith({ id: 'd-1' }, { status: 'ASSIGNED' });
  });
});

describe('seedProducts', () => {
  it('carga productos si la tabla está vacía', async () => {
    const repo = fakeRepo();
    repo.count.mockResolvedValue(0);
    await seedProducts(repo as any);
    expect(repo.save).toHaveBeenCalledWith(SEED_PRODUCTS);
  });

  it('no hace nada si ya hay productos', async () => {
    const repo = fakeRepo();
    repo.count.mockResolvedValue(3);
    await seedProducts(repo as any);
    expect(repo.save).not.toHaveBeenCalled();
  });
});
