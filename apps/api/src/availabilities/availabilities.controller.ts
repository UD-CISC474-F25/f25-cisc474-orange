import {
  Controller,
  Get,
  UseGuards,
  Patch,
  Body,
  Param,
  Post,
  Delete,
  UnauthorizedException,
} from '@nestjs/common';
import { AvailabilitiesService } from './availabilities.service';
import { AuthGuard } from '@nestjs/passport';
import {
  AvailabilityCreateIn,
  AvailabilityUpdateIn,
} from '@repo/api/availabilities';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtUser } from '../auth/jwt.strategy';

@Controller('availabilities')
export class AvailabilitiesController {
  constructor(private availabilitiesService: AvailabilitiesService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get()
  findAll() {
    return this.availabilitiesService.findAll();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  findMyAvailabilities(@CurrentUser() auth: JwtUser) {
    if (!auth || !auth.userId) {
      throw new UnauthorizedException();
    }
    return this.availabilitiesService.findByUserId(auth.userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.availabilitiesService.findOne(id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  createAvailability(
    @CurrentUser() auth: JwtUser,
    @Body() createAvailabilityDto: Omit<AvailabilityCreateIn, 'userId'>,
  ) {
    if (!auth || !auth.userId) {
      throw new UnauthorizedException();
    }
    return this.availabilitiesService.createAvailability({
      ...createAvailabilityDto,
      userId: auth.userId,
    });
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  updateAvailabilityById(
    @Param('id') id: string,
    @Body() updateAvailabilityDto: AvailabilityUpdateIn,
  ) {
    return this.availabilitiesService.updateAvailabilityById(
      id,
      updateAvailabilityDto,
    );
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  deleteAvailabilityById(@Param('id') id: string) {
    return this.availabilitiesService.deleteAvailabilityById(id);
  }
}
