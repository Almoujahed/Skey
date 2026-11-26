import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserAddress } from '../entities/user-address.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserAddress)
    private addressRepository: Repository<UserAddress>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepository.find({ relations: { addresses: true } });
  }

  async findById(id: string): Promise<User> {
    return this.userRepository.findOne({ where: { id }, relations: { addresses: true } });
  }

  async findByEmail(email: string): Promise<User> {
    return this.userRepository.findOne({ where: { email } });
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.userRepository.create(userData);
    return this.userRepository.save(user);
  }

  async update(id: string, userData: Partial<User>): Promise<User> {
    await this.userRepository.update(id, userData);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.userRepository.delete(id);
  }

  async addAddress(userId: string, addressData: Partial<UserAddress>): Promise<UserAddress> {
    const address = this.addressRepository.create({
      ...addressData,
      userId,
    });
    return this.addressRepository.save(address);
  }

  async getAddresses(userId: string): Promise<UserAddress[]> {
    return this.addressRepository.find({ where: { userId } });
  }
}
