import { Router } from 'express';
import { register, login, refresh, logout, me, uploadMyAvatar, deleteMyAvatar } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { uploadProductImageMemory } from '../config/multerMemory';

const router = Router();

router.post('/register', register as any);
router.post('/login', login as any);
router.post('/refresh', refresh as any);
router.post('/logout', logout as any);
router.get('/me', authenticate as any, me as any);
router.post('/me/avatar', authenticate as any, uploadProductImageMemory.single('image'), uploadMyAvatar as any);
router.delete('/me/avatar', authenticate as any, deleteMyAvatar as any);

export default router;
