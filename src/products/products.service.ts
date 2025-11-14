import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Product } from '../entities/product.entity';
import { Transaction } from '../entities/transaction.entity';
import { TransactionType } from '../entities/transaction.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { AdjustProductDto } from './dto/adjust-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    private dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const product = this.productsRepository.create(createProductDto);
    return await this.productsRepository.save(product);
  }

  async findOne(id: string): Promise<Product | null> {
    return await this.productsRepository.findOne({ where: { id } });
  }

  async getStatus(id: string) {
    const product = await this.findOne(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return {
      id: product.id,
      name: product.name,
      quantity: product.quantity,
      available: product.quantity > 0,
    };
  }

  async adjust(
    id: string,
    adjustProductDto: Omit<AdjustProductDto, 'id'>,
  ) {
    const product = await this.findOne(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    const newQuantity = product.quantity + adjustProductDto.quantity;
    if (newQuantity < 0) {
      throw new BadRequestException(
        'Insufficient stock. Cannot adjust quantity below zero.',
      );
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      product.quantity = newQuantity;
      await queryRunner.manager.save(product);

      const transaction = queryRunner.manager.create(Transaction, {
        productId: product.id,
        userId: adjustProductDto.userId || null,
        quantity: adjustProductDto.quantity,
        type:
          adjustProductDto.quantity > 0
            ? TransactionType.IN
            : TransactionType.OUT,
      });

      await queryRunner.manager.save(transaction);
      await queryRunner.commitTransaction();

      return {
        product: {
          id: product.id,
          name: product.name,
          quantity: product.quantity,
        },
        transaction: {
          id: transaction.id,
          quantity: transaction.quantity,
          type: transaction.type,
          createdAt: transaction.createdAt,
        },
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

