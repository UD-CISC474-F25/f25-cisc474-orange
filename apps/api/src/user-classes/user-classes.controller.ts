import {
  Controller,
  Get,
  UseGuards,
  Patch,
  Body,
  Param,
  Post,
  Delete,
    Query,
} from '@nestjs/common';
import { UserClassesService } from './user-classes.service';
import { AuthGuard } from '@nestjs/passport';
import { UserClassCreateIn, UserClassUpdateIn , UserClassOut } from '@repo/api/user-classes';

@Controller('user-classes')
export class UserClassesController {
    constructor(private  userClassesService: UserClassesService) {}
    
       // @UseGuards(AuthGuard('jwt'))
        @Get('me')
        findAll() {
            return this.userClassesService.findAll();
        }
    
        //@UseGuards(AuthGuard('jwt'))
        @Get(':id')
        findOne(@Param('id') id: string) {
            return this.userClassesService.findOne(id);
        }
    
        //@UseGuards(AuthGuard('jwt'))
        @Post()
        createUserClass(@Body() createUserClassDto: UserClassCreateIn) {
            return this.userClassesService.createUserClass(createUserClassDto);
        }
    
       // @UseGuards(AuthGuard('jwt'))
        @Patch(':id')
        updateUserClassById(@Param('id') id: string, @Body() updateUserClassDto: UserClassUpdateIn) {
            return this.userClassesService.updateUserClassById(id, updateUserClassDto);
        }
    
       // @UseGuards(AuthGuard('jwt'))
        @Delete(':id')
        deleteUserClassById(@Param('id') id: string) {
            return this.userClassesService.deleteUserClassById(id);
        }
        @Post()
        addUserToClass(@Body() dto: UserClassCreateIn){
            // Implementation for adding a user to a class
            return this.userClassesService.addUserToClass(dto);
        }
        @Get('me')// Get classes for the current user
        async getMyClasses(@Query('userId') userId: string): Promise<UserClassOut[]> {
            return this.userClassesService.getMyClasses(userId);
        }
    }