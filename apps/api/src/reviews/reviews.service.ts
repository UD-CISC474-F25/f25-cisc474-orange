import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import {
  ReviewCreateIn,
  ReviewUpdateIn,
  ReviewsListFilter,
} from '@repo/api/reviews';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(reviewerId: string, data: ReviewCreateIn) {
    const { revieweeId, rating, comment } = data;

    // Prevent self-reviews
    if (reviewerId === revieweeId) {
      throw new BadRequestException('Cannot review yourself');
    }

    // Check if already reviewed
    const existingReview = await this.prisma.review.findUnique({
      where: {
        reviewerId_revieweeId: {
          reviewerId,
          revieweeId,
        },
      },
    });

    if (existingReview) {
      throw new BadRequestException('You already reviewed this person');
    }

    return this.prisma.review.create({
      data: {
        reviewerId,
        revieweeId,
        rating,
        comment: comment || null,
      },
      include: {
        reviewer: { select: { id: true, name: true, image: true } },
        reviewee: { select: { id: true, name: true, image: true } },
      },
    });
  }

  async findAll(filter: ReviewsListFilter) {
    const {
      reviewerId,
      revieweeId,
      minRating,
      isVisible,
      limit = 10,
      cursor,
    } = filter;

    const where: any = {};
    if (reviewerId) where.reviewerId = reviewerId;
    if (revieweeId) where.revieweeId = revieweeId;
    if (minRating) where.rating = { gte: minRating };
    if (isVisible !== undefined) where.isVisible = isVisible;

    return this.prisma.review.findMany({
      where,
      include: {
        reviewer: { select: { id: true, name: true, image: true } },
        reviewee: { select: { id: true, name: true, image: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });
  }

  async findByUserId(userId: string) {
    const reviews = await this.prisma.review.findMany({
      where: {
        revieweeId: userId,
        isVisible: true,
      },
      include: {
        reviewer: { select: { id: true, name: true, image: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    return {
      reviews,
      averageRating: Number(avgRating.toFixed(1)),
      totalReviews: reviews.length,
    };
  }

  async update(id: string, reviewerId: string, data: ReviewUpdateIn) {
    const review = await this.prisma.review.findUnique({ where: { id } });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.reviewerId !== reviewerId) {
      throw new BadRequestException('You can only update your own reviews');
    }

    return this.prisma.review.update({
      where: { id },
      data,
      include: {
        reviewer: { select: { id: true, name: true, image: true } },
        reviewee: { select: { id: true, name: true, image: true } },
      },
    });
  }

  async remove(id: string, reviewerId: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.reviewerId !== reviewerId) {
      throw new BadRequestException('You can only delete your own reviews');
    }

    return this.prisma.review.update({
      where: { id },
      data: { isVisible: false },
    });
  }
}
