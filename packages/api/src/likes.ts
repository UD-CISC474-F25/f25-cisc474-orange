import { z } from 'zod';
import { Pagination } from './queries';
import { UserRef } from './users';
import { ClassRef } from './classes';

// Reference DTO (lightweight relation embed)
export const LikeRef = z.object({
  id: z.string().uuid(),
  fromUserId: z.string().uuid(),
  toUserId: z.string().uuid(),
  classId: z.string().uuid(),
  createdAt: z.coerce.date(),
});
export type LikeRef = z.infer<typeof LikeRef>;

// Output DTO (API responses)
export const LikeOut = z.object({
  id: z.string().uuid(),
  createdAt: z.coerce.date(),
  fromUser: UserRef,
  toUser: UserRef,
  class: ClassRef,
});
export type LikeOut = z.infer<typeof LikeOut>;

// Creation DTO (API request bodies)
export const LikeCreateIn = z.object({
  fromUserId: z.string().uuid(),
  toUserId: z.string().uuid(),
  classId: z.string().uuid(),
});
export type LikeCreateIn = z.infer<typeof LikeCreateIn>;

// Update DTO (API request bodies)
export const LikeUpdateIn = z.object({
  // Usually likes aren’t updated, but keeping consistent:
  fromUserId: z.string().uuid().optional(),
  toUserId: z.string().uuid().optional(),
  classId: z.string().uuid().optional(),
});
export type LikeUpdateIn = z.infer<typeof LikeUpdateIn>;

// Query DTO (API query parameters)
export const LikesListFilter = Pagination.extend({
  fromUserId: z.string().uuid().optional(),
  toUserId: z.string().uuid().optional(),
  classId: z.string().uuid().optional(),
});
export type LikesListFilter = z.infer<typeof LikesListFilter>;
