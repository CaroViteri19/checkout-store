import {
  BadGatewayException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { CustomersController } from '../src/infrastructure/http/customers.controller';
import { DeliveriesController } from '../src/infrastructure/http/deliveries.controller';
import { ProductsController } from '../src/infrastructure/http/products.controller';
import { toHttp } from '../src/infrastructure/http/to-http';
import { TransactionsController } from '../src/infrastructure/http/transactions.controller';
import { fail, ok } from '../src/shared/result';
import { product, transaction } from './mocks';

describe('toHttp', () => {
  it('devuelve el valor si es ok', () => {
    expect(toHttp(ok(1))).toBe(1);
  });

  it('convierte los errores en respuestas HTTP', () => {
    expect(() => toHttp(fail('NOT_FOUND', 'x'))).toThrow(NotFoundException);
    expect(() => toHttp(fail('OUT_OF_STOCK', 'x'))).toThrow(ConflictException);
    expect(() => toHttp(fail('PAYMENT_ERROR', 'x'))).toThrow(BadGatewayException);
  });
});

describe('ProductsController', () => {
  const useCase = {
    execute: jest.fn().mockResolvedValue(ok([product])),
    findOne: jest.fn().mockResolvedValue(ok(product)),
  };
  const controller = new ProductsController(useCase as any);

  it('GET /products', async () => {
    expect(await controller.findAll()).toEqual([product]);
  });

  it('GET /products/:id', async () => {
    expect(await controller.findOne(1)).toEqual(product);
  });
});

describe('TransactionsController', () => {
  const create = { execute: jest.fn().mockResolvedValue(ok(transaction)) };
  const get = { execute: jest.fn().mockResolvedValue(ok(transaction)) };
  const delivery = { findByTransaction: jest.fn().mockResolvedValue(ok({ id: 'd-1' })) };
  const controller = new TransactionsController(create as any, get as any, delivery as any);

  it('POST /transactions', async () => {
    expect(await controller.create({} as any)).toEqual(transaction);
  });

  it('GET /transactions/:id', async () => {
    expect(await controller.findOne('tx-1')).toEqual(transaction);
  });

  it('GET /transactions/:id/delivery', async () => {
    expect(await controller.findDelivery('tx-1')).toEqual({ id: 'd-1' });
  });
});

describe('CustomersController y DeliveriesController', () => {
  it('GET /customers/:id', async () => {
    const useCase = { execute: jest.fn().mockResolvedValue(ok({ id: 'c-1' })) };
    expect(await new CustomersController(useCase as any).findOne('c-1')).toEqual({ id: 'c-1' });
  });

  it('GET /deliveries/:id', async () => {
    const useCase = { execute: jest.fn().mockResolvedValue(ok({ id: 'd-1' })) };
    expect(await new DeliveriesController(useCase as any).findOne('d-1')).toEqual({ id: 'd-1' });
  });
});
