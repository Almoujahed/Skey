import { Response, NextFunction } from 'express';
import { AppDataSource } from '../config/database';
import { User } from '../models/User';
import { AuthenticationError, AuthorizationError } from '../utils/errors';
import { AuthenticatedRequest } from '../types';
import { verifyToken } from '../utils/helpers';

const userRepository = () => AppDataSource.getRepository(User);

// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================

export const authenticate = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = (req.headers as any).authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Access token required');
    }

    const token = authHeader.substring(7);
    
    if (!token) {
      throw new AuthenticationError('Access token required');
    }

    // Verify token
    const payload = verifyToken(token);
    
    // Check if user exists and is active
    const user = await userRepository().findOne({
      where: { id: payload.userId, isActive: true },
      relations: ['userRoles', 'userRoles.role'],
    });

    if (!user) {
      throw new AuthenticationError('User not found or inactive');
    }

    // Attach user to request
    req.user = payload;
    req.token = token;
    
    next();
  } catch (error) {
    next(error);
  }
};

// Optional authentication - doesn't fail if no token
export const optionalAuth = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = (req.headers as any).authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);
    
    if (!token) {
      return next();
    }

    const payload = verifyToken(token);
    
    const user = await userRepository().findOne({
      where: { id: payload.userId, isActive: true },
    });

    if (user) {
      req.user = payload;
      req.token = token;
    }
    
    next();
  } catch {
    // Silently fail for optional auth
    next();
  }
};

// ============================================
// AUTHORIZATION MIDDLEWARE
// ============================================

export const requireRole = (...roles: string[]) => {
  return async (
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AuthenticationError();
      }

      const hasRole = req.user.roles.some((role) => roles.includes(role));
      
      if (!hasRole) {
        throw new AuthorizationError(
          `Required role: ${roles.join(' or ')}`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const requirePermission = (...permissions: string[]) => {
  return async (
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AuthenticationError();
      }

      const hasPermission = req.user.permissions.some((perm) =>
        permissions.includes(perm)
      );

      if (!hasPermission) {
        throw new AuthorizationError(
          `Required permission: ${permissions.join(' or ')}`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

// Admin middleware shorthand
export const requireAdmin = requireRole('super_admin', 'admin');

// Manager middleware shorthand
export const requireManager = requireRole('super_admin', 'admin', 'manager');

// Driver middleware shorthand
export const requireDriver = requireRole('super_admin', 'admin', 'manager', 'driver');
