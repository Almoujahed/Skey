import { Router } from 'express';
import { getOffers, getFlashSale } from '../controllers/offerController';

const router = Router();

router.get('/', getOffers);
router.get('/flash-sale', getFlashSale);

export default router;
