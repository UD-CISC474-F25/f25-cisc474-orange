import { z } from 'zod';
import { Pagination } from './queries';
import { UserRef } from './users';
import { MatchRef } from './matches';

// Reference DTO (lightweight relation embed)
export const MessageRef = z.object({
  id: z.string().uuid(),
  matchId: z.string().uuid(),
  senderId: z.string().uuid(),
  receiverId: z.string().uuid(),
  content: z.string(),
  sentAt: z.coerce.date(),
});
export type MessageRef = z.infer<typeof MessageRef>;

// Output DTO (API responses)
export const MessageOut = z.object({
  id: z.string().uuid(),
  content: z.string(),
  sentAt: z.coerce.date(),
  match: MatchRef.optional(),
  sender: UserRef.optional(),
  receiver: UserRef.optional(),
});
export type MessageOut = z.infer<typeof MessageOut>;

// Creation DTO (API request bodies)
export const MessageCreateIn = z.object({
  matchId: z.string().uuid(),
  senderId: z.string().uuid(),
  receiverId: z.string().uuid(),
  content: z.string().min(1),
});
export type MessageCreateIn = z.infer<typeof MessageCreateIn>;

// Update DTO (API request bodies)
export const MessageUpdateIn = z.object({
  content: z.string().min(1).optional(),
});
export type MessageUpdateIn = z.infer<typeof MessageUpdateIn>;

// Query DTO (API query parameters)
export const MessagesListFilter = Pagination.extend({
  matchId: z.string().uuid().optional(),
  senderId: z.string().uuid().optional(),
  receiverId: z.string().uuid().optional(),
});
export type MessagesListFilter = z.infer<typeof MessagesListFilter>;
