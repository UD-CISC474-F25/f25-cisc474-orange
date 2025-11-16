import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UserCreateIn, UserUpdateIn } from '@repo/api/users';
import { HttpException } from '@nestjs/common/exceptions/http.exception';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }

  findAll() {
    return this.prisma.user.findMany({
      include: {
        classes: {
          include: {
            class: true
          }
        },
        availabilities: true
      }
    });
  }

  findOne(id: string) {
    return this.prisma.user.findFirst({
      where: { id },
      include: {
        classes: {
          include: {
            class: true
          }
        },
        availabilities: true
      }
    });
  }

  findByEmail(email: string) {
    return this.prisma.user.findFirst({ where: { email } });
  }

  createUser(userData: UserCreateIn) {
    return this.prisma.user.create({ data: userData });
  }

  async updateUserById(id: string, userData: UserUpdateIn) {
    const findUser = await this.findOne(id);
    if (!findUser) {
      throw new HttpException('User not Found', 404);
    }
    return this.prisma.user.update({ where: { id: id }, data: userData });
  }

  async deleteUserById(id: string) {
    const findUser = await this.findOne(id);
    if (!findUser) {
      throw new HttpException('User not Found', 404);
    }
    return this.prisma.user.delete({ where: { id: id } })
  }
}