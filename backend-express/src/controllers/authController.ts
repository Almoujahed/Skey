import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/business/authService';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body;
    const result = await authService.register({ email, password, firstName, lastName, phone });

    res.status(201).json({
      success: true,
      data: {
        user: result.user,
        token: result.token,
        refreshToken: result.refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);

    res.json({
      success: true,
      data: {
        user: result.user,
        token: result.token,
        refreshToken: result.refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refresh(refreshToken);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    await authService.logout(refreshToken);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.me((req as any).user.userId);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const uploadMyAvatar = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.updateAvatar((req as any).user.userId, req.file);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const deleteMyAvatar = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.deleteAvatar((req as any).user.userId);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
