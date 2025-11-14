import { TransactionType } from '../../entities/transaction.entity';

export class TransactionResponseDto {
  id: string;
  userId: string | null;
  productId: string;
  quantity: number;
  type: TransactionType;
  createdAt: Date;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  product?: {
    id: string;
    name: string;
  };
}

