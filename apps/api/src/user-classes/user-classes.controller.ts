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
import { UserClassesService } from './user-classes.service';
import { AuthGuard } from '@nestjs/passport';
import { UserClassCreateIn, UserClassUpdateIn } from '@repo/api/user-classes';

@Controller('user-classes')
export class UserClassesController {
    constructor(private  userClassesService: UserClassesService) {}
    
        @UseGuards(AuthGuard('jwt'))
        @Get()
        findAll() {
            return this.userClassesService.findAll();
        }
    
        @UseGuards(AuthGuard('jwt'))
        @Get(':id')
        findOne(@Param('id') id: string) {
            return this.userClassesService.findOne(id);
        }
    
        @UseGuards(AuthGuard('jwt'))
        @Post()
        createUserClass(@Body() createUserClassDto: UserClassCreateIn) {
            return this.userClassesService.createUserClass(createUserClassDto);
        }
    
        @UseGuards(AuthGuard('jwt'))
        @Patch(':id')
        updateUserClassById(@Param('id') id: string, @Body() updateUserClassDto: UserClassUpdateIn) {
            return this.userClassesService.updateUserClassById(id, updateUserClassDto);
        }
    
        @UseGuards(AuthGuard('jwt'))
        @Delete(':id')
        deleteUserClassById(@Param('id') id: string) {
            return this.userClassesService.deleteUserClassById(id);
        }
}
