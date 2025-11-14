import { Controller, Post, Put, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { AdjustProductDto } from './dto/adjust-product.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createProductDto: CreateProductDto) {
    return await this.productsService.create(createProductDto);
  }

  @Put('adjust')
  @HttpCode(HttpStatus.OK)
  async adjust(@Body() adjustProductDto: AdjustProductDto) {
    const { id, ...adjustDto } = adjustProductDto;
    return await this.productsService.adjust(id, adjustDto);
  }
}

