import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateTransactionUseCase } from './application/create-transaction.use-case';
import { FinishTransactionService } from './application/finish-transaction.service';
import { GetCustomerUseCase } from './application/get-customer.use-case';
import { GetDeliveryUseCase } from './application/get-delivery.use-case';
import { GetProductsUseCase } from './application/get-products.use-case';
import { GetTransactionUseCase } from './application/get-transaction.use-case';
import { CUSTOMER_REPOSITORY } from './domain/ports/customer.repository';
import { DELIVERY_REPOSITORY } from './domain/ports/delivery.repository';
import { PAYMENT_GATEWAY } from './domain/ports/payment.gateway';
import { PRODUCT_REPOSITORY } from './domain/ports/product.repository';
import { TRANSACTION_REPOSITORY } from './domain/ports/transaction.repository';
import { CustomerEntity } from './infrastructure/database/entities/customer.entity';
import { DeliveryEntity } from './infrastructure/database/entities/delivery.entity';
import { ProductEntity } from './infrastructure/database/entities/product.entity';
import { TransactionEntity } from './infrastructure/database/entities/transaction.entity';
import { CustomerTypeormRepository } from './infrastructure/database/repositories/customer.typeorm.repository';
import { DeliveryTypeormRepository } from './infrastructure/database/repositories/delivery.typeorm.repository';
import { ProductTypeormRepository } from './infrastructure/database/repositories/product.typeorm.repository';
import { TransactionTypeormRepository } from './infrastructure/database/repositories/transaction.typeorm.repository';
import { CustomersController } from './infrastructure/http/customers.controller';
import { DeliveriesController } from './infrastructure/http/deliveries.controller';
import { ProductsController } from './infrastructure/http/products.controller';
import { TransactionsController } from './infrastructure/http/transactions.controller';
import { PaymentGatewayAdapter } from './infrastructure/payment/payment.gateway.adapter';

const entities = [ProductEntity, CustomerEntity, TransactionEntity, DeliveryEntity];

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
      entities,
      // Crea las tablas automáticamente a partir de las entidades.
      synchronize: true,
    }),
    TypeOrmModule.forFeature(entities),
  ],
  controllers: [ProductsController, TransactionsController, CustomersController, DeliveriesController],
  providers: [
    // Puertos -> adaptadores
    { provide: PRODUCT_REPOSITORY, useClass: ProductTypeormRepository },
    { provide: CUSTOMER_REPOSITORY, useClass: CustomerTypeormRepository },
    { provide: TRANSACTION_REPOSITORY, useClass: TransactionTypeormRepository },
    { provide: DELIVERY_REPOSITORY, useClass: DeliveryTypeormRepository },
    {
      provide: PAYMENT_GATEWAY,
      useFactory: () =>
        new PaymentGatewayAdapter({
          apiUrl: process.env.PAYMENT_API_URL ?? '',
          publicKey: process.env.PAYMENT_PUBLIC_KEY ?? '',
          integrityKey: process.env.PAYMENT_INTEGRITY_KEY ?? '',
        }),
    },
    // Casos de uso
    GetProductsUseCase,
    CreateTransactionUseCase,
    GetTransactionUseCase,
    GetCustomerUseCase,
    GetDeliveryUseCase,
    FinishTransactionService,
  ],
})
export class AppModule {}
