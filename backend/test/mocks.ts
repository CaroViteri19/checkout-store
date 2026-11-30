// Datos y dobles de prueba compartidos entre los tests.
import { Product } from '../src/domain/models/product';
import { Transaction } from '../src/domain/models/transaction';

export const product: Product = {
  id: 1,
  name: 'Audífonos',
  description: 'Bluetooth',
  price: 100000,
  stock: 5,
  imageUrl: 'https://example.com/a.jpg',
};

export const transaction: Transaction = {
  id: 'tx-1',
  reference: 'TX-1',
  productId: 1,
  customerId: 'c-1',
  quantity: 1,
  productAmount: 100000,
  baseFee: 3000,
  deliveryFee: 10000,
  total: 113000,
  status: 'PENDING',
  externalId: 'ext-1',
  createdAt: new Date('2026-01-01'),
};

export function mockRepositories() {
  return {
    products: { findAll: jest.fn(), findById: jest.fn(), decreaseStock: jest.fn() },
    customers: { findById: jest.fn(), findByEmail: jest.fn(), save: jest.fn() },
    transactions: { findById: jest.fn(), create: jest.fn(), update: jest.fn() },
    deliveries: {
      findById: jest.fn(),
      findByTransactionId: jest.fn(),
      create: jest.fn(),
      updateStatus: jest.fn(),
    },
    gateway: { createPayment: jest.fn(), getPayment: jest.fn() },
  };
}
