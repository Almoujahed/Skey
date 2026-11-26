import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    validateUser(email: string, password: string): Promise<any>;
    login(user: any): Promise<{
        access_token: string;
        user: any;
    }>;
    register(email: string, password: string, firstName: string, lastName: string): Promise<{
        id: string;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        avatarUrl: string;
        emailVerified: boolean;
        phoneVerified: boolean;
        isActive: boolean;
        lastLoginAt: Date;
        createdAt: Date;
        updatedAt: Date;
        addresses: import("../entities/user-address.entity").UserAddress[];
        paymentMethods: import("../entities/user-payment-method.entity").UserPaymentMethod[];
    }>;
}
