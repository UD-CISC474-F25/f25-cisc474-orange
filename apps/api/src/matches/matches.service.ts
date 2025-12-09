import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MatchCreateIn, MatchUpdateIn } from '@repo/api/matches';
import { HttpException } from '@nestjs/common/exceptions/http.exception';

@Injectable()
export class MatchesService {
    constructor(private prisma: PrismaService) { }

    findAll() {
        return this.prisma.match.findMany();
    }

    findOne(id: string) {
        return this.prisma.match.findFirst({
            where: { id },
            include: {
                initiator: true,
                receiver: true,
                class: true
            }
        });
    }

    createMatch(matchData: MatchCreateIn) {
        return this.prisma.match.create({ data: matchData });
    }

    async updateMatchById(id: string, matchData: MatchUpdateIn) {
        const findMatch = await this.findOne(id);
        if (!findMatch) {
            throw new HttpException('Match not Found', 404);
        }
        return this.prisma.match.update({ where: { id: id }, data: matchData });
    }

    async deleteMatchById(id: string) {
        const findMatch = await this.findOne(id);
        if (!findMatch) {
            throw new HttpException('Match not Found', 404);
        }
        return this.prisma.match.delete({ where: { id: id } })
    }

    async findUserMatches(userId: string) {
        const matches = await this.prisma.match.findMany({
            where: {
                OR: [
                    { initiatorId: userId },
                    { receiverId: userId }
                ]
            },
            include: {
                initiator: true,
                receiver: true,
                class: true
            }
        });

        return matches;
    }
}