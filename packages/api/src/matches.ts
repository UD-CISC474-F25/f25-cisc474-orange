import { z } from 'zod';
import { Pagination } from './queries';
import { UserRef } from './users';
import { ClassRef } from './classes';

// Reference DTO (lightweight relation embed)
export const MatchRef = z.object({
  id: z.string().uuid(),
  initiatorId: z.string().uuid(),
  receiverId: z.string().uuid(),
  classId: z.string().uuid(),
  createdAt: z.coerce.date(),
});
export type MatchRef = z.infer<typeof MatchRef>;

// Output DTO (API responses)
export const MatchOut = z.object({
  id: z.string().uuid(),
  createdAt: z.coerce.date(),
  initiator: UserRef,
  receiver: UserRef,
  class: ClassRef,
});
export type MatchOut = z.infer<typeof MatchOut>;

// Creation DTO (API request bodies)
export const MatchCreateIn = z.object({
  initiatorId: z.string().uuid(),
  receiverId: z.string().uuid(),
  classId: z.string().uuid(),
});
export type MatchCreateIn = z.infer<typeof MatchCreateIn>;

// Update DTO (API request bodies)
export const MatchUpdateIn = z.object({
  // Usually matches aren’t updated, but keeping consistent:
  initiatorId: z.string().uuid().optional(),
  receiverId: z.string().uuid().optional(),
  classId: z.string().uuid().optional(),
});
export type MatchUpdateIn = z.infer<typeof MatchUpdateIn>;

// Query DTO (API query parameters)
export const MatchesListFilter = Pagination.extend({
  initiatorId: z.string().uuid().optional(),
  receiverId: z.string().uuid().optional(),
  classId: z.string().uuid().optional(),
});
export type MatchesListFilter = z.infer<typeof MatchesListFilter>;
