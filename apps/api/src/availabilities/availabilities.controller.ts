import {
  Controller,
  Get,
  UseGuards,
  Patch,
  Body,
  Param,
  Post,
  Delete,
} from '@nestjs/common';
import { AvailabilitiesService } from './availabilities.service';
import { AuthGuard } from '@nestjs/passport';
import { AvailabilityCreateIn, AvailabilityUpdateIn } from '@repo/api/availabilities';

@Controller('availabilities')
export class AvailabilitiesController {
    constructor(private  availabilitiesService: AvailabilitiesService) {}

    @UseGuards(AuthGuard('jwt'))
    @Get()
    findAll() {
        return this.availabilitiesService.findAll();
    }
    @UseGuards(AuthGuard('jwt'))
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.availabilitiesService.findOne(id);
    }
    @UseGuards(AuthGuard('jwt'))
    @Post()
    createAvailability(@Body() createAvailabilityDto: AvailabilityCreateIn) {
        return this.availabilitiesService.createAvailability(createAvailabilityDto);
    }
    @UseGuards(AuthGuard('jwt'))
    @Patch(':id')
    updateAvailabilityById(@Param('id') id: string,  @Body() updateAvailabilityDto: AvailabilityUpdateIn) {
        return this.availabilitiesService.updateAvailabilityById(id, updateAvailabilityDto);
    }
    @UseGuards(AuthGuard('jwt'))
    @Delete(':id')
    deleteAvailabilityById(@Param('id') id: string) {
        return this.availabilitiesService.deleteAvailabilityById(id);
    }
}
