import { Router } from 'express';
import { register, login, refresh, logout, me } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/register', register as any);
router.post('/login', login as any);
router.post('/refresh', refresh as any);
router.post('/logout', logout as any);
router.get('/me', authenticate as any, me as any);

export default router;
