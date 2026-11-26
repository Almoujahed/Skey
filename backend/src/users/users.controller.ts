import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  @Post()
  async create(@Body() userData: any) {
    return this.usersService.create(userData);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() userData: any) {
    return this.usersService.update(id, userData);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string) {
    await this.usersService.delete(id);
    return { message: 'User deleted' };
  }

  @Post(':id/addresses')
  @UseGuards(JwtAuthGuard)
  async addAddress(@Param('id') userId: string, @Body() addressData: any) {
    return this.usersService.addAddress(userId, addressData);
  }

  @Get(':id/addresses')
  @UseGuards(JwtAuthGuard)
  async getAddresses(@Param('id') userId: string) {
    return this.usersService.getAddresses(userId);
  }
}
