import { Router } from 'express';
import {
  getAddresses, createAddress, updateAddress, deleteAddress
} from '../controllers/addressController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate as any, getAddresses as any);
router.post('/', authenticate as any, createAddress as any);
router.patch('/:id', authenticate as any, updateAddress as any);
router.delete('/:id', authenticate as any, deleteAddress as any);

export default router;
