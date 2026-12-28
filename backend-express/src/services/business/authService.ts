import { AppDataSource } from '../../config/database';
import { User } from '../../models/User';
import { RefreshToken } from '../../models/RefreshToken';
import { skeyDataService } from '../skeyDataService';
import { SKEY_ENABLED, isSkeyProductionMode } from '../../config/skeyDatabase';
import {
  generateTokenPair,
  hashPassword,
  comparePassword,
  verifyRefreshToken,
  hashToken,
} from '../../utils/helpers';
import { ValidationError, AuthenticationError, ConflictError, SkeyUnavailableError } from '../../utils/errors';
import { ImageService } from '../imageService/ImageService';

const imageService = new ImageService();

const userRepo = () => AppDataSource.getRepository(User);
const refreshTokenRepo = () => AppDataSource.getRepository(RefreshToken);

// Randomly-salted bcrypt hash of a throwaway value, generated once on first
// use. It is compared when the login email is not registered so the response
// time matches the real-account path — otherwise the missing bcrypt compare
// (~100ms) would reveal which emails are registered (user enumeration).
let dummyPasswordHashPromise: Promise<string> | null = null;
const getDummyPasswordHash = (): Promise<string> => {
  dummyPasswordHashPromise ??= hashPassword('login-timing-equalization');
  return dummyPasswordHashPromise;
};

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface AuthResult {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    role: string;
    skeyCustomerId?: string;
    avatar?: string | null;
  };
  token: string;
  refreshToken: string;
}

export interface RefreshResult {
  token: string;
  refreshToken: string;
}

/**
 * Auth business service.
 *
 * Wraps the existing authentication behaviour: local User records are the
 * authentication identity, while customer master records live in Skey when
 * integration is enabled.
 */
export class AuthService {
  async register(input: RegisterInput): Promise<AuthResult> {
    const { password, firstName, lastName, phone } = input;
    const email = (input.email || '').trim().toLowerCase();

    if (!email || !password || !firstName || !lastName) {
      throw new ValidationError('All fields are required');
    }

    const existingUser = await userRepo().findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    if (phone) {
      const existingPhone = await userRepo().findOne({ where: { phone } });
      if (existingPhone) {
        throw new ConflictError('Phone number already registered');
      }
    }

    const hashedPassword = await hashPassword(password);

    let skeyCustomerId: string | undefined;
    if (isSkeyProductionMode() || SKEY_ENABLED) {
      const skeyCustomer = await skeyDataService.createCustomer({
        email,
        firstName,
        lastName,
        phone,
        isActive: true,
        isVerified: false,
      });
      skeyCustomerId = skeyCustomer.id;
    }

    if (isSkeyProductionMode() && !skeyCustomerId) {
      throw new SkeyUnavailableError('Customer master record could not be created in Skey');
    }

    const user = userRepo().create({
      email,
      passwordHash: hashedPassword,
      firstName,
      lastName,
      phone,
      role: 'customer',
      isActive: true,
      isVerified: false,
      metadata: skeyCustomerId ? { skeyCustomerId } : undefined,
    });

    await userRepo().save(user);

    const { accessToken, refreshToken } = generateTokenPair({
      userId: user.id,
      email: user.email,
      roles: [user.role],
      permissions: [],
    });

    const refreshTokenEntity = new RefreshToken();
    refreshTokenEntity.userId = user.id;
    refreshTokenEntity.tokenHash = hashToken(refreshToken);
    refreshTokenEntity.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await refreshTokenRepo().save(refreshTokenEntity);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        skeyCustomerId,
      },
      token: accessToken,
      refreshToken,
    };
  }

  async login(email: string, password: string): Promise<AuthResult> {
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw new ValidationError('Email and password are required');
    }

    const user = await userRepo().findOne({
      where: { email: normalizedEmail },
      relations: ['userRoles', 'userRoles.role'],
    });
    if (!user || !user.isActive) {
      await comparePassword(password, await getDummyPasswordHash());
      throw new AuthenticationError('Invalid credentials');
    }

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      throw new AuthenticationError('Invalid credentials');
    }

    // Read-only demo mode (API_READ_ONLY): authenticate and sign tokens
    // without touching the database — skip the lastLoginAt stamp and the
    // refresh-token persistence. JWT signing/verification is unchanged.
    const readOnlyMode = process.env.API_READ_ONLY === 'true';
    if (!readOnlyMode) {
      user.lastLoginAt = new Date();
      await userRepo().save(user);
    }

    const { accessToken, refreshToken } = generateTokenPair({
      userId: user.id,
      email: user.email,
      roles: [user.role],
      permissions: [],
    });

    if (!readOnlyMode) {
      const refreshTokenEntity = new RefreshToken();
      refreshTokenEntity.userId = user.id;
      refreshTokenEntity.tokenHash = hashToken(refreshToken);
      refreshTokenEntity.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await refreshTokenRepo().save(refreshTokenEntity);
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
      },
      token: accessToken,
      refreshToken,
    };
  }

  async refresh(refreshToken: string): Promise<RefreshResult> {
    if (!refreshToken) {
      throw new ValidationError('Refresh token is required');
    }

    const payload = verifyRefreshToken(refreshToken);
    const storedToken = await refreshTokenRepo().findOne({
      where: { tokenHash: hashToken(refreshToken) },
    });

    if (!storedToken || !storedToken.isValid) {
      throw new AuthenticationError('Invalid refresh token');
    }

    const user = await userRepo().findOne({
      where: { id: payload.userId },
      relations: ['userRoles', 'userRoles.role'],
    });
    if (!user || !user.isActive) {
      throw new AuthenticationError('User not found');
    }

    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = generateTokenPair({
      userId: user.id,
      email: user.email,
      roles: [user.role],
      permissions: [],
    });

    storedToken.revokedAt = new Date();
    storedToken.revokedReason = 'Token refresh';
    await refreshTokenRepo().save(storedToken);

    const newRefreshTokenEntity = new RefreshToken();
    newRefreshTokenEntity.userId = user.id;
    newRefreshTokenEntity.tokenHash = hashToken(newRefreshToken);
    newRefreshTokenEntity.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await refreshTokenRepo().save(newRefreshTokenEntity);

    return {
      token: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshToken?: string): Promise<void> {
    // Read-only demo mode: nothing was persisted at login, so there is
    // nothing to revoke — skip the database update entirely.
    if (process.env.API_READ_ONLY === 'true') {
      return;
    }
    if (refreshToken) {
      const storedToken = await refreshTokenRepo().findOne({ where: { tokenHash: hashToken(refreshToken) } });
      if (storedToken) {
        storedToken.revokedAt = new Date();
        storedToken.revokedReason = 'User logout';
        await refreshTokenRepo().save(storedToken);
      }
    }
  }

  async updateAvatar(userId: string, file?: Express.Multer.File): Promise<Record<string, unknown>> {
    if (!file) throw new ValidationError('Image file is required');
    const user = await userRepo().findOne({ where: { id: userId } });
    if (!user) throw new AuthenticationError('User not found');
    const asset = await imageService.uploadImage(file, {
      altText: 'Profile avatar',
      metadata: { userId, purpose: 'profile-avatar' },
    });
    user.avatarUrl = asset.primaryUrl;
    await userRepo().save(user);
    return this.me(userId);
  }

  async deleteAvatar(userId: string): Promise<Record<string, unknown>> {
    const user = await userRepo().findOne({ where: { id: userId } });
    if (!user) throw new AuthenticationError('User not found');
    user.avatarUrl = null;
    await userRepo().save(user);
    return this.me(userId);
  }

  async me(userId: string): Promise<Record<string, unknown>> {
    const user = await userRepo().findOne({
      where: { id: userId },
      relations: ['userRoles', 'userRoles.role'],
    });

    if (!user) {
      throw new AuthenticationError('User not found');
    }

    // Explicit safe DTO: never expose passwordHash or any credential field.
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      displayName: user.displayName,
      phone: user.phone,
      avatar: user.avatar,
      role: user.role,
      roles: (user.userRoles ?? []).map((userRole) => userRole.role?.name).filter(Boolean),
      isActive: user.isActive,
      isVerified: user.isVerified,
      isEmailVerified: user.isEmailVerified,
      isPhoneVerified: user.isPhoneVerified,
      preferredLanguage: user.preferredLanguage,
      preferredCurrency: user.preferredCurrency,
      timezone: user.timezone,
      dateOfBirth: user.dateOfBirth,
      gender: user.gender,
      lastLoginAt: user.lastLoginAt,
      metadata: user.metadata,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

export const authService = new AuthService();
