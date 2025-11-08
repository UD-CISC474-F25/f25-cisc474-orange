import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UserClassCreateIn, UserClassUpdateIn } from '@repo/api/user-classes';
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

    createUserClass(userClassData: UserClassCreateIn) {
        return this.prisma.userClass.create({ data: userClassData });
    }

    async updateUserClassById(id: string, userClassData: UserClassUpdateIn) {
        const findUserClass = await this.findOne(id);
        if (!findUserClass) {
            throw new HttpException('User Class not Found', 404);
        }
        return this.prisma.userClass.update({ where: { id: id }, data: userClassData });
    }

    async deleteUserClassById(id: string) {
        const findUserClass = await this.findOne(id);
        if (!findUserClass) {
            throw new HttpException('User Class not Found', 404);
        }
        return this.prisma.userClass.delete({ where: { id: id } })
    }
}
