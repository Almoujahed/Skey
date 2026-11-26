import { UsersService } from './users.service';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    findAll(): Promise<import("../entities/user.entity").User[]>;
    findById(id: string): Promise<import("../entities/user.entity").User>;
    create(userData: any): Promise<import("../entities/user.entity").User>;
    update(id: string, userData: any): Promise<import("../entities/user.entity").User>;
    delete(id: string): Promise<{
        message: string;
    }>;
    addAddress(userId: string, addressData: any): Promise<import("../entities/user-address.entity").UserAddress>;
    getAddresses(userId: string): Promise<import("../entities/user-address.entity").UserAddress[]>;
}
