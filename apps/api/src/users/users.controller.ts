import {
  Controller,
  Get,
  UnauthorizedException,
  UseGuards,
  Patch,
  Body,
  Param,
  Post,
  Delete,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CurrentUser } from 'src/auth/current-user.decorator';
import { JwtUser } from 'src/auth/jwt.strategy';
import { AuthGuard } from '@nestjs/passport';
import { UserCreateIn, UserUpdateIn } from '../../../../packages/api/src/users';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}
  
  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  async getCurrentUser(@CurrentUser() auth: JwtUser) {
    console.log(auth);
    if (!auth || !auth.userId) {
      throw new UnauthorizedException();
    }
    const user = await this.usersService.findOrCreateUser(auth);
    if (!user) {
      throw new Error('User not found');
    }
    // Return only what your client needs (include the DB id!)
    console.log(auth);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      bio :user.bio,
      // optionally roles, picture, etc.
    };
  }


  @Post()
async createUser(@Body() data: UserCreateIn) {
  return this.usersService.createUser(data);
}
  
  @Get(':id')
  async getUserById(@Param('id') id: string) {
    return this.usersService.getUserById(id);
  }
  @Patch(':id')
  async updateUser(@Param('id') id: string, @Body() data: UserUpdateIn) {
    return this.usersService.updateUser(id, data);
  }
  @Get()
  async getAllUsers() {
    return this.usersService.getAllUsers();
  }
  @Delete(':id')
  async deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUserById(id);
  }
}