import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { GetProductsUseCase } from '../../application/get-products.use-case';
import { toHttp } from './to-http';

@Controller('products')
export class ProductsController {
  constructor(private readonly getProducts: GetProductsUseCase) {}

  @Get()
  async findAll() {
    return toHttp(await this.getProducts.execute());
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return toHttp(await this.getProducts.findOne(id));
  }
}
