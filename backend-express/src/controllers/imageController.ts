import { Request, Response, NextFunction } from 'express';
import { ImageService } from '../services/imageService/ImageService';
import logger from '../config/logger';

const imageService = new ImageService();

export const uploadImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const file = (req as any).file as Express.Multer.File | undefined;
    if (!file) {
      res.status(400).json({
        success: false,
        error: { code: 'NO_FILE', message: 'No image file was provided' },
      });
      return;
    }

    const asset = await imageService.uploadImage(file, {
      altText: req.body.altText,
      metadata: req.body.metadata ? JSON.parse(req.body.metadata) : undefined,
    });

    res.status(201).json({
      success: true,
      data: asset,
    });
  } catch (error) {
    logger.error('Image upload failed:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'UPLOAD_FAILED',
        message: error instanceof Error ? error.message : 'Failed to upload image',
      },
    });
  }
};

export const getImageByHash = async (req: Request, res: Response): Promise<void> => {
  try {
    const asset = await imageService.getImageByHash(req.params.hash);
    if (!asset) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Image not found' },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: asset,
    });
  } catch (error) {
    logger.error('Failed to fetch image by hash:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to fetch image',
      },
    });
  }
};

export const deleteImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const asset = await imageService.deleteImage(req.params.id);
    if (!asset) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Image not found' },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: asset,
    });
  } catch (error) {
    logger.error('Failed to delete image:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'DELETE_FAILED',
        message: error instanceof Error ? error.message : 'Failed to delete image',
      },
    });
  }
};

// Serves the image binary straight from the asset row. Required on
// serverless deployments where the local filesystem is ephemeral and the
// stored /uploads URLs would 404 (see ImageService serverless db mode).
export const getImageFile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const asset = await imageService.getImageByHash(req.params.hash);
    const variant = String(req.query.variant || 'primary');
    const meta: any = asset?.metadata || {};
    const b64 =
      variant === 'thumbnail' ? meta.dbThumbnail : variant === 'medium' ? meta.dbMedium : meta.dbPrimary;
    if (!asset || !b64) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Image not found' } });
      return;
    }
    const buffer = Buffer.from(String(b64), 'base64');
    res.setHeader('Content-Type', asset.mimeType || 'image/webp');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
};
