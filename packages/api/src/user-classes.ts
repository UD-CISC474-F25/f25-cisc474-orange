import { z } from 'zod';
import { Pagination } from './queries';
import { UserRef } from './users';
import { ClassRef } from './classes';

// Reference DTO (for embedding lightweight user/class info)
export const UserClassRef = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  classId: z.string().uuid(),
});
export type UserClassRef = z.infer<typeof UserClassRef>;

// Output DTO (API responses)
export const UserClassOut = z.object({
  id: z.string().uuid(),
  user: UserRef.optional(),
  class: ClassRef.optional(),
});
export type UserClassOut = z.infer<typeof UserClassOut>;

// Creation DTO (API request bodies)
export const UserClassCreateIn = z.object({
  userId: z.string().uuid(),
  classId: z.string().uuid(),
});
export type UserClassCreateIn = z.infer<typeof UserClassCreateIn>;

// Update DTO (API request bodies)
export const UserClassUpdateIn = z.object({
  userId: z.string().uuid().optional(),
  classId: z.string().uuid().optional(),
});
export type UserClassUpdateIn = z.infer<typeof UserClassUpdateIn>;

// Query DTO (API query parameters)
export const UserClassesListFilter = Pagination.extend({
  userId: z.string().uuid().optional(),
  classId: z.string().uuid().optional(),
});
export type UserClassesListFilter = z.infer<typeof UserClassesListFilter>;
