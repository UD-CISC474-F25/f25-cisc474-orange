import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import {
  AvailabilityCreateIn,
  AvailabilityUpdateIn,
} from '@repo/api/availabilities';
import { HttpException } from '@nestjs/common/exceptions/http.exception';

@Injectable()
export class AvailabilitiesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.availability.findMany();
  }

  findByUserId(userId: string) {
    return this.prisma.availability.findMany({
      where: { userId },
      orderBy: {
        dayOfWeek: 'asc',
      },
    });
  }

  findOne(id: string) {
    return this.prisma.availability.findFirst({ where: { id } });
  }

  createAvailability(availabilityData: AvailabilityCreateIn) {
    return this.prisma.availability.create({ data: availabilityData });
  }
  async updateAvailabilityById(
    id: string,
    availabilityData: AvailabilityUpdateIn,
  ) {
    const findAvailability = await this.findOne(id);
    if (!findAvailability) {
      throw new HttpException('Availability not Found', 404);
    }
    return this.prisma.availability.update({
      where: { id: id },
      data: availabilityData,
    });
  }

  async deleteAvailabilityById(id: string) {
    const findAvailability = await this.findOne(id);
    if (!findAvailability) {
      throw new HttpException('Availability not Found', 404);
    }
    return this.prisma.availability.delete({ where: { id: id } });
  }
}
