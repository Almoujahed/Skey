import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserAddress } from '../entities/user-address.entity';
export declare class UsersService {
    private userRepository;
    private addressRepository;
    constructor(userRepository: Repository<User>, addressRepository: Repository<UserAddress>);
    findAll(): Promise<User[]>;
    findById(id: string): Promise<User>;
    findByEmail(email: string): Promise<User>;
    create(userData: Partial<User>): Promise<User>;
    update(id: string, userData: Partial<User>): Promise<User>;
    delete(id: string): Promise<void>;
    addAddress(userId: string, addressData: Partial<UserAddress>): Promise<UserAddress>;
    getAddresses(userId: string): Promise<UserAddress[]>;
}
