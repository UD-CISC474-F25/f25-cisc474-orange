import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UserClassCreateIn, UserClassUpdateIn ,UserClassOut} from '@repo/api/user-classes';
import { HttpException } from '@nestjs/common/exceptions/http.exception';

@Injectable()
export class UserClassesService {
    constructor(private prisma: PrismaService) { }

    findAll() {
        return this.prisma.userClass.findMany();
    }

    findOne(id: string) {
        return this.prisma.userClass.findFirst({ where: { id } });
    }
   
    async createUserClass(userId: string, classId: string) {
      return this.prisma.userClass.create({
        data: { userId, classId },
        include: { class: true },
      });
    }

    async getUserClasses(userId: string) {
      return this.prisma.userClass.findMany({
        where: { userId },
        include: { class: true },
      });
    }
    async updateUserClassById(
      id: string,
      updateUserClassDto: UserClassUpdateIn
    ) {
      return this.prisma.userClass.update({
        where: { id },
        data: updateUserClassDto,
        include: {
          class: true,   // optional: include related class
          user: true     // optional: include related user
        }
      });
    }
  
    
      async getMyClasses(userId: string): Promise<UserClassOut[]> {
        return this.prisma.userClass.findMany({
          where: { userId },
          include: {
            user: { select: { id: true, name: true, email: true } },
            class: { select: { id: true, code: true, title: true } },
          },
        });
      }
    async deleteUserClassById(id: string) {
        const findUserClass = await this.findOne(id);
        if (!findUserClass) {
            throw new HttpException('User Class not Found', 404);
        }
        return this.prisma.userClass.delete({ where: { id: id } })
    }
}
