import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import {
  ReviewCreateIn,
  ReviewUpdateIn,
  ReviewsListFilter,
} from '@repo/api/reviews';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtUser } from '../auth/jwt.strategy';

@Controller('reviews')
@UseGuards(AuthGuard('jwt'))
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  create(
    @CurrentUser() auth: JwtUser,
    @Body() createReviewDto: ReviewCreateIn,
  ) {
    if (!auth || !auth.userId) {
      throw new UnauthorizedException();
    }
    return this.reviewsService.create(auth.userId, createReviewDto);
  }

  @Get()
  findAll(@Query() filter: ReviewsListFilter) {
    return this.reviewsService.findAll(filter);
  }

  @Get('user/:userId')
  findByUserId(@Param('userId') userId: string) {
    return this.reviewsService.findByUserId(userId);
  }

  @Patch(':id')
  update(
    @CurrentUser() auth: JwtUser,
    @Param('id') id: string,
    @Body() updateReviewDto: ReviewUpdateIn,
  ) {
    if (!auth || !auth.userId) {
      throw new UnauthorizedException();
    }
    return this.reviewsService.update(id, auth.userId, updateReviewDto);
  }

  @Delete(':id')
  remove(@CurrentUser() auth: JwtUser, @Param('id') id: string) {
    if (!auth || !auth.userId) {
      throw new UnauthorizedException();
    }
    return this.reviewsService.remove(id, auth.userId);
  }
}
