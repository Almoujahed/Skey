import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/database';
import { UserAddress } from '../models/UserAddress';
import { ValidationError, NotFoundError } from '../utils/errors';

const addressRepo = () => AppDataSource.getRepository(UserAddress);

export const getAddresses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;

    const addresses = await addressRepo().find({
      where: { userId,  },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });

    res.json({ success: true, data: addresses });
  } catch (error) {
    next(error);
  }
};

export const createAddress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { label, streetAddress, city, subCity, neighborhood, buildingName, apartmentNumber, floorNumber, landmark, postalCode, latitude, longitude, isDefault } = req.body;

    if (!streetAddress || !city) {
      throw new ValidationError('Street address and city are required');
    }

    if (isDefault) {
      await addressRepo()
        .createQueryBuilder()
        .update(UserAddress)
        .set({ isDefault: false })
        .where('user_id = :userId', { userId })
        .execute();
    }

    const address = addressRepo().create({
      userId,
      label: label || 'Home',
      streetAddress,
      city,
      subCity,
      neighborhood,
      buildingName,
      apartmentNumber,
      floorNumber,
      landmark,
      postalCode,
      latitude,
      longitude,
      isDefault: isDefault || false,
    });

    await addressRepo().save(address);

    res.status(201).json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
};

export const updateAddress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { id } = req.params;
    const updates = req.body;

    const address = await addressRepo().findOne({ where: { id, userId } });
    if (!address) {
      throw new NotFoundError('Address not found');
    }

    if (updates.isDefault) {
      await addressRepo()
        .createQueryBuilder()
        .update(UserAddress)
        .set({ isDefault: false })
        .where('user_id = :userId', { userId })
        .execute();
    }

    Object.assign(address, updates);
    await addressRepo().save(address);

    res.json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
};

export const deleteAddress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { id } = req.params;

    const address = await addressRepo().findOne({ where: { id, userId } });
    if (!address) {
      throw new NotFoundError('Address not found');
    }

    await addressRepo().softDelete(id);

    res.json({ success: true, message: 'Address deleted' });
  } catch (error) {
    next(error);
  }
};
