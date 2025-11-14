import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { TransactionsService } from './transactions.service';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll() {
    return await this.transactionsService.findAll();
  }
}

