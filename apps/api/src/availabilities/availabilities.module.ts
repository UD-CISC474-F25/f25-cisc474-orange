import { Module } from '@nestjs/common';
import { AvailabilitiesService } from './availabilities.service';
import { AvailabilitiesController } from './availabilities.controller';
import { PrismaService } from 'src/prisma.service';

@Module({
  providers: [AvailabilitiesService, PrismaService],
  controllers: [AvailabilitiesController]
})
export class AvailabilitiesModule {}
