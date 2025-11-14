import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../entities/transaction.entity';
import { TransactionResponseDto } from './dto/transaction-response.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
  ) {}

  async findAll(): Promise<TransactionResponseDto[]> {
    const transactions = await this.transactionsRepository.find({
      relations: ['user', 'product'],
      order: { createdAt: 'DESC' },
    });

    return transactions.map((transaction) => ({
      id: transaction.id,
      userId: transaction.userId,
      productId: transaction.productId,
      quantity: transaction.quantity,
      type: transaction.type,
      createdAt: transaction.createdAt,
      user: transaction.user
        ? {
            id: transaction.user.id,
            name: transaction.user.name,
            email: transaction.user.email,
          }
        : undefined,
      product: transaction.product
        ? {
            id: transaction.product.id,
            name: transaction.product.name,
          }
        : undefined,
    }));
  }
}

