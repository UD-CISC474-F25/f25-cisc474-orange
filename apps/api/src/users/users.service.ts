import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UserCreateIn, UserUpdateIn } from '../../../../packages/api/src/users';
import { HttpException } from '@nestjs/common/exceptions/http.exception';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }
  

  async findOrCreateUser(auth0User: {
    // Auth0 user object
    sub: string;
    email?: string;
    name?: string;
    picture?: string;
  }) {
    
    const existingAuth = await this.prisma.authentication.findUnique({
      where: {
        provider_providerId: {
          provider: 'auth0',
          providerId: auth0User.sub,
        },
      },
      include: { user: true },
    });

    if (existingAuth) {
      return existingAuth.user;
    }

    const newUser = await this.prisma.user.create({
      data: {
        name: auth0User.name ?? '-',
        email: auth0User.email ?? '-',
        image: auth0User.picture ?? '-',
        authentications: {
          create: {
            provider: 'auth0',
            providerId: auth0User.sub,
          },
        },
      },
      include: { authentications: true },
    });

    return newUser;
  }

  async findByAuth0Sub(sub: string) {
    // finds user by Auth0 sub
    return this.prisma.user.findFirst({
      where: {
        authentications: {
          some: { provider: 'auth0', providerId: sub },
        },
      },
      include: { authentications: true },
    });
  }
  async createUser(data: UserCreateIn) {
    return this.prisma.user.create({ data });
  }
  
  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      // retrieves user by id with classes and availabilities
      where: { id },
      include: {
        classes: { include: { class: true } },
        availabilities: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateUser(id: string, data: UserUpdateIn) {
    // updates user by id and returns updated user with classes and availabilities
    return this.prisma.user.update({
      where: { id },
      data,
      include: {
        classes: { include: { class: true } },
        availabilities: true,
      },
    });
  }
  async getAllUsers() {
    // retrieves all users with their classes and availabilities
    return this.prisma.user.findMany({
      include: {
        classes: { include: { class: true } },
        availabilities: true,
      },
    });
  }

  async findOrCreateByEmail(email: string, data: UserCreateIn) {
    // finds user by email or creates a new one if not found
  let user = await this.findByEmail(email);
  if (!user) {
    user = await this.prisma.user.create({ data });
  }
  return user;
}

  async findOne(id: string) {
    // finds user by id
    return this.prisma.user.findUnique({ where: { id } });
  }
  findByEmail(email: string) {
    // finds user by email
    return this.prisma.user.findUnique({ where: { email } });
  }
  
  async deleteUserById(id: string) {
    // deletes user by id after checking if they exist
    const findUser = await this.findOne(id);
    if (!findUser) {
      throw new HttpException('User not Found', 404);
    }
    return this.prisma.user.delete({ where: { id: id } })
  }
}