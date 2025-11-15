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
import { CurrentUser } from 'src/auth/current-user.decorator';
import { JwtUser } from 'src/auth/jwt.strategy';


@Controller('user-classes')
export class UserClassesController {
    constructor(private  userClassesService: UserClassesService) {}
    
        
        // endpoints : add class to user (table : userClasses )
        // endpoints : list all user classes (table :userClasses )

        @UseGuards(AuthGuard('jwt'))
        @Get('me')
        getMyClasses(@CurrentUser() user: JwtUser): Promise<UserClassOut[]> {
            return this.userClassesService.getMyClasses(user.userId);
        }
        @UseGuards(AuthGuard('jwt'))
        @Get()
        findAll() {
            return this.userClassesService.findAll();
        }

        @UseGuards(AuthGuard('jwt'))
        @Post()
        createUserClass(
            @CurrentUser() user: JwtUser,
            @Body() dto: UserClassCreateIn
          ) {
            return this.userClassesService.createUserClass(user.userId, dto.classId);
          }
    
        @UseGuards(AuthGuard('jwt'))
        @Get(':id')
        findOne(@Param('id') id: string) {
            return this.userClassesService.findOne(id);
        }
    
        
       @UseGuards(AuthGuard('jwt'))
        @Patch(':id')
        updateUserClassById(
            @Param('id') id: string,
            @Body() updateUserClassDto: UserClassUpdateIn
        ) {
            return this.userClassesService.updateUserClassById(id, updateUserClassDto);
        }
    
        @UseGuards(AuthGuard('jwt'))
        @Delete(':id')
        deleteUserClassById(@Param('id') id: string) {
            return this.userClassesService.deleteUserClassById(id);
        }
        
        
    }