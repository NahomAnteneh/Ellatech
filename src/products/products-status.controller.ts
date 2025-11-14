import { Controller, Get, HttpCode, HttpStatus, Param } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('status')
export class ProductStatusController {
  constructor(private readonly productsService: ProductsService) {}

  @Get(':productId')
  @HttpCode(HttpStatus.OK)
  async getStatus(@Param('productId') productId: string) {
    return await this.productsService.getStatus(productId);
  }
}


