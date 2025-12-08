import { z } from 'zod';
import { Pagination } from './queries';
import { UserRef } from './users';

export const ReviewRef = z.object({
  id: z.string().cuid(),
  reviewerId: z.string().cuid(),
  revieweeId: z.string().cuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  createdAt: z.coerce.date(),
  isVisible: z.boolean(),
});
export type ReviewRef = z.infer<typeof ReviewRef>;

export const ReviewOut = z.object({
  id: z.string().cuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  createdAt: z.coerce.date(),
  isVisible: z.boolean(),
  reviewer: UserRef,
  reviewee: UserRef,
});
export type ReviewOut = z.infer<typeof ReviewOut>;

export const ReviewsWithStats = z.object({
  reviews: z.array(ReviewOut),
  averageRating: z.number(),
  totalReviews: z.number(),
});
export type ReviewsWithStats = z.infer<typeof ReviewsWithStats>;

export const ReviewCreateIn = z.object({
  revieweeId: z.string().cuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});
export type ReviewCreateIn = z.infer<typeof ReviewCreateIn>;

export const ReviewUpdateIn = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().optional(),
  isVisible: z.boolean().optional(),
});
export type ReviewUpdateIn = z.infer<typeof ReviewUpdateIn>;

export const ReviewsListFilter = z.object({
  limit: z.number().int().positive().optional().default(10),
  cursor: z.string().optional(),
  reviewerId: z.string().cuid().optional(),
  revieweeId: z.string().cuid().optional(),
  minRating: z.number().int().min(1).max(5).optional(),
  isVisible: z.boolean().optional(),
});
export type ReviewsListFilter = z.infer<typeof ReviewsListFilter>;
