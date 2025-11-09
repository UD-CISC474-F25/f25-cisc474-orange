import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { LikeCreateIn, LikeUpdateIn } from '@repo/api/likes';
import { HttpException } from '@nestjs/common/exceptions/http.exception';

@Injectable()
export class LikesService {
    constructor(private prisma: PrismaService) { }

    findAll() {
        return this.prisma.like.findMany();
    }

    findOne(id: string) {
        return this.prisma.like.findFirst({ where: { id } });
    }

    createLike(likeData: LikeCreateIn) {
        return this.prisma.like.create({ data: likeData });
    }

    async updateLikeById(id: string, likeData: LikeUpdateIn) {
        const findLike = await this.findOne(id);
        if (!findLike) {
            throw new HttpException('Like not Found', 404);
        }
        return this.prisma.like.update({ where: { id: id }, data: likeData });
    }

    async deleteLikeById(id: string) {
        const findLike = await this.findOne(id);
        if (!findLike) {
            throw new HttpException('Like not Found', 404);
        }
        return this.prisma.like.delete({ where: { id: id } })
    }
}
