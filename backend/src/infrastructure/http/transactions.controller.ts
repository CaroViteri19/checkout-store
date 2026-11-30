import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CreateTransactionUseCase } from '../../application/create-transaction.use-case';
import { GetDeliveryUseCase } from '../../application/get-delivery.use-case';
import { GetTransactionUseCase } from '../../application/get-transaction.use-case';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { toHttp } from './to-http';

@Controller('transactions')
export class TransactionsController {
  constructor(
    private readonly createTransaction: CreateTransactionUseCase,
    private readonly getTransaction: GetTransactionUseCase,
    private readonly getDelivery: GetDeliveryUseCase,
  ) {}

  @Post()
  async create(@Body() body: CreateTransactionDto) {
    return toHttp(await this.createTransaction.execute(body));
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return toHttp(await this.getTransaction.execute(id));
  }

  @Get(':id/delivery')
  async findDelivery(@Param('id', ParseUUIDPipe) id: string) {
    return toHttp(await this.getDelivery.findByTransaction(id));
  }
}
