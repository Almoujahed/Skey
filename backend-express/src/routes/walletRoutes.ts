import { Router } from 'express';
import { getWallet, getTransactions } from '../controllers/walletController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate as any, getWallet as any);
router.get('/transactions', authenticate as any, getTransactions as any);

export default router;
