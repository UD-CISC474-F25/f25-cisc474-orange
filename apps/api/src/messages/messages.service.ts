import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MessageCreateIn, MessageUpdateIn } from '@repo/api/messages';
import { HttpException } from '@nestjs/common/exceptions/http.exception';

@Injectable()
export class MessagesService {
    constructor(private prisma: PrismaService) { }

    findAll() {
        return this.prisma.message.findMany();
    }

    findOne(id: string) {
        return this.prisma.message.findFirst({ where: { id } });
    }

    createMessage(messageData: MessageCreateIn) {
        return this.prisma.message.create({
            data: messageData,
            include: {
                sender: true,
                receiver: true,
                match: true
            }
        });
    }

    async findByMatchId(matchId: string) {
        const messages = await this.prisma.message.findMany({
            where: { matchId },
            include: {
                sender: true,
                receiver: true,
                match: true
            },
            orderBy: {
                sentAt: 'asc'
            }
        });
        return messages;
    }
    async updateMessageById(id: string, messageData: MessageUpdateIn) {
        const findMessage = await this.findOne(id);
        if (!findMessage) {
            throw new HttpException('Message not Found', 404);
        }
        return this.prisma.message.update({ where: { id: id }, data: messageData });
    }

    async deleteMessageById(id: string) {
        const findMessage = await this.findOne(id);
        if (!findMessage) {
            throw new HttpException('Message not Found', 404);
        }
        return this.prisma.message.delete({ where: { id: id } })
    }
}
