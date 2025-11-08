import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UserCreateIn, UserUpdateIn } from '../../../../packages/api/src/users';
import { HttpException } from '@nestjs/common/exceptions/http.exception';
import { User } from '@auth0/auth0-react';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }

  async findOrCreateByEmail(email: string, data: UserCreateIn) {
    // checks if user exists, if not creates it
    let user = await this.findByEmail(email);
    if (!user) {
      user = await this.createUser(data);
    }
    return user;
  }
  findAll() {
    return this.prisma.user.findMany();
  }
  findOne(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }
  
  async findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }
  
  async createUser( userData: UserCreateIn) {
    return this.prisma.user.create({ data: userData });
  }
  
  async updateUserById(id: string, data: Partial<User>) {
    const findUser = await this.findOne(id);
    if (!findUser) {
      throw new HttpException('User not Found', 404);
    }
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async deleteUserById(id: string) {
    const findUser = await this.findOne(id);
    if (!findUser) {
      throw new HttpException('User not Found', 404);
    }
    return this.prisma.user.delete({ where: { id: id } })
  }
}