import { Router } from 'express';
import { uploadImage, getImageByHash, deleteImage } from '../controllers/imageController';
import { uploadProductImageMemory } from '../config/multerMemory';
import { authenticate, optionalAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// POST /api/v1/images/upload (authentication required — anonymous upload is
// rejected before multer runs, so no file is read into memory or processed)
router.post(
  '/upload',
  authenticate as any,
  uploadProductImageMemory.single('image'),
  uploadImage as any
);

// GET /api/v1/images/:hash
router.get('/:hash', optionalAuth as any, getImageByHash as any);

// DELETE /api/v1/images/:id (admin only)
router.delete('/:id', authenticate as any, requireAdmin as any, deleteImage as any);

export default router;
