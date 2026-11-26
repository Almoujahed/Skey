import { AuthService } from './auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(body: {
        email: string;
        password: string;
    }): Promise<{
        access_token: string;
        user: any;
    }>;
    register(body: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
    }): Promise<{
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
    getProfile(req: any): Promise<any>;
}
