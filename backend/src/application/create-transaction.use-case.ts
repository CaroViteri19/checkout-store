import { randomUUID } from 'crypto';
import { Inject, Injectable } from '@nestjs/common';
import { calculateAmounts } from '../domain/fees';
import { Customer } from '../domain/models/customer';
import { Product } from '../domain/models/product';
import { Transaction } from '../domain/models/transaction';
import { CUSTOMER_REPOSITORY, CustomerRepository } from '../domain/ports/customer.repository';
import { DELIVERY_REPOSITORY, DeliveryRepository } from '../domain/ports/delivery.repository';
import { PAYMENT_GATEWAY, PaymentGateway } from '../domain/ports/payment.gateway';
import { PRODUCT_REPOSITORY, ProductRepository } from '../domain/ports/product.repository';
import { TRANSACTION_REPOSITORY, TransactionRepository } from '../domain/ports/transaction.repository';
import { Result, fail, ok } from '../shared/result';
import { FinishTransactionService } from './finish-transaction.service';

export interface CreateTransactionInput {
  productId: number;
  quantity: number;
  customer: { fullName: string; email: string; phone: string };
  delivery: { address: string; city: string };
  cardToken: string;
  installments: number;
}

@Injectable()
export class CreateTransactionUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository,
    @Inject(CUSTOMER_REPOSITORY) private readonly customers: CustomerRepository,
    @Inject(TRANSACTION_REPOSITORY) private readonly transactions: TransactionRepository,
    @Inject(DELIVERY_REPOSITORY) private readonly deliveries: DeliveryRepository,
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
    private readonly finisher: FinishTransactionService,
  ) {}

  async execute(input: CreateTransactionInput): Promise<Result<Transaction>> {
    // Paso 1: validar producto y stock
    const productResult = await this.checkStock(input.productId, input.quantity);
    if (!productResult.ok) return productResult;
    const product = productResult.value;

    // Paso 2: guardar el cliente y crear la transacción en PENDING
    const customer = await this.saveCustomer(input.customer);
    const transaction = await this.createPending(product, customer, input.quantity);

    // Paso 3: registrar la entrega (queda pendiente hasta que el pago termine)
    await this.deliveries.create({
      transactionId: transaction.id,
      customerId: customer.id,
      productId: product.id,
      quantity: input.quantity,
      address: input.delivery.address,
      city: input.delivery.city,
      status: 'PENDING',
    });

    // Paso 4: enviar el pago al proveedor
    return this.sendPayment(transaction, customer, input);
  }

  private async checkStock(productId: number, quantity: number): Promise<Result<Product>> {
    const product = await this.products.findById(productId);
    if (!product) {
      return fail('NOT_FOUND', 'Producto no encontrado');
    }
    if (product.stock < quantity) {
      return fail('OUT_OF_STOCK', 'No hay unidades suficientes');
    }
    return ok(product);
  }

  // Si el cliente ya existe por correo, se actualizan sus datos.
  private async saveCustomer(data: CreateTransactionInput['customer']): Promise<Customer> {
    const existing = await this.customers.findByEmail(data.email);
    return this.customers.save({ ...data, id: existing?.id });
  }

  private createPending(product: Product, customer: Customer, quantity: number) {
    const amounts = calculateAmounts(product.price, quantity);
    return this.transactions.create({
      reference: `TX-${randomUUID()}`,
      productId: product.id,
      customerId: customer.id,
      quantity,
      ...amounts,
      status: 'PENDING',
      externalId: null,
    });
  }

  private async sendPayment(
    transaction: Transaction,
    customer: Customer,
    input: CreateTransactionInput,
  ): Promise<Result<Transaction>> {
    try {
      const payment = await this.gateway.createPayment({
        reference: transaction.reference,
        amountInCents: transaction.total * 100,
        customerEmail: customer.email,
        cardToken: input.cardToken,
        installments: input.installments,
      });
      const saved = await this.transactions.update(transaction.id, { externalId: payment.id });

      // Normalmente el proveedor responde PENDING; si ya trae el resultado final, se cierra aquí.
      if (payment.status !== 'PENDING') {
        return ok(await this.finisher.finish(saved, payment.status));
      }
      return ok(saved);
    } catch {
      // Si el proveedor falla, la transacción queda en ERROR y la entrega se cancela.
      return ok(await this.finisher.finish(transaction, 'ERROR'));
    }
  }
}
