import { Module } from '@nestjs/common';
import { UserClassesController } from './user-classes.controller';
import { UserClassesService } from './user-classes.service';
import { PrismaService } from 'src/prisma.service';

@Module({
  controllers: [UserClassesController],
  providers: [UserClassesService, PrismaService],
})
export class UserClassesModule {}
