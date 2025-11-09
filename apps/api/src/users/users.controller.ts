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
import { UserCreateIn, UserUpdateIn, UserOut} from '@repo/api/users';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) { }

  // @UseGuards(AuthGuard('jwt'))

  @Get('me1')
  async me1() {
    // Simulate a valid user object
    const auth = { userId: 'test-user-id' };
    console.log(auth);
    if (!auth || !auth.userId) {
      throw new UnauthorizedException();
    }
    // Simulate a user from DB
    const user = {
      id: 'test-user-id',
      name: 'Test User',
      email: 'test@example.com',
      emailVerified: true,
    };
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,

    };
  }
  //@UseGuards(AuthGuard('jwt'))

  @Get('me')

  async me(@CurrentUser() auth: JwtUser) {
    /*if (!auth || !auth.userId) {
    throw new UnauthorizedException();
     }*/
    //const user = await this.usersService.findOne(auth.userId);
    const user = await this.usersService.findOne('cmhr8vo2q0000rq0cc8lcixbf');
    /*if (!user) {
      throw new Error('User not found');
    }*/

    // Return only what your client needs (include the DB id!)
    return {
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      image: user.image,
      bio: user.bio,
      // optionally roles, picture, etc.
    };
  }
  //@UseGuards(AuthGuard('jwt'))
  @Patch('me')
  async updateMe(@CurrentUser() auth: JwtUser, @Body() updateUserDto: UserUpdateIn) {
    if (!auth || !auth.userId) {
      throw new UnauthorizedException();
    }
    return this.usersService.updateUser(auth.userId, updateUserDto);
  }

  //@UseGuards(AuthGuard('jwt'))
  @Get()
  findAll() {
    return this.usersService.getAllUsers();
  }

  //@UseGuards(AuthGuard('jwt'))
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  //@UseGuards(AuthGuard('jwt'))
  @Post()
  createUser(@Body() createUserDto: UserCreateIn) {
    return this.usersService.createUser(createUserDto);
  }

  //@UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  updateUserById(@Param('id') id: string, @Body() updateUserDto: UserUpdateIn) {
    return this.usersService.updateUser(id, updateUserDto);
  }

  //@UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  deleteUserById(@Param('id') id: string) {
    return this.usersService.deleteUserById(id);
  }
}