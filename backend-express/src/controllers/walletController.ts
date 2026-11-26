import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/database';
import { Wallet } from '../models/Wallet';
import { WalletTransaction } from '../models/WalletTransaction';
import { NotFoundError } from '../utils/errors';

const walletRepo = () => AppDataSource.getRepository(Wallet);
const walletTxRepo = () => AppDataSource.getRepository(WalletTransaction);

export const getWallet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;

    let wallet = await walletRepo().findOne({
      where: { userId },
      relations: ['transactions'],
    });

    if (!wallet) {
      wallet = walletRepo().create({
        userId,
        balance: 0,
        currency: 'USD',
      });
      await walletRepo().save(wallet);
    }

    // Get recent transactions
    const transactions = await walletTxRepo().find({
      where: { walletId: wallet.id },
      order: { createdAt: 'DESC' },
      take: 20,
    });

    res.json({
      success: true,
      data: {
        ...wallet,
        transactions,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getTransactions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { page = 1, limit = 20 } = req.query;

    const wallet = await walletRepo().findOne({ where: { userId } });
    if (!wallet) {
      throw new NotFoundError('Wallet not found');
    }

    const [transactions, total] = await walletTxRepo().findAndCount({
      where: { walletId: wallet.id },
      order: { createdAt: 'DESC' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    res.json({
      success: true,
      data: transactions,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};
