import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UserCreateIn, UserUpdateIn } from '@repo/api/users';
import { HttpException } from '@nestjs/common/exceptions/http.exception';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';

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
    // finds user by email
    return this.prisma.user.findUnique({ where: { email } });
  }
  
  async deleteUserById(id: string) {
    // deletes user by id after checking if they exist
    const findUser = await this.findOne(id);
    if (!findUser) {
      throw new HttpException('User not Found', 404);
    }
    return this.prisma.user.delete({ where: { id: id } })
  }
}