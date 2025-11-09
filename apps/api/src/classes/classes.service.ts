import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClassCreateIn, ClassUpdateIn } from '@repo/api/classes';
import { HttpException } from '@nestjs/common/exceptions/http.exception';

@Injectable()
export class ClassesService {
    constructor(private prisma: PrismaService) { }

    findAll() {
        return this.prisma.class.findMany();
    }

    findOne(id: string) {
        return this.prisma.class.findFirst({ where: { id } });
    }

    createClass(classData: ClassCreateIn) {
        return this.prisma.class.create({ data: classData });
    }

    async updateClassById(id: string, classData: ClassUpdateIn) {
        const findClass = await this.findOne(id);
        if (!findClass) {
            throw new HttpException('Class not Found', 404);
        }
        return this.prisma.class.update({ where: { id: id }, data: classData });
    }

    async deleteClassById(id: string) {
        const findClass = await this.findOne(id);
        if (!findClass) {
            throw new HttpException('Class not Found', 404);
        }
        return this.prisma.class.delete({ where: { id: id } })
    }
}
