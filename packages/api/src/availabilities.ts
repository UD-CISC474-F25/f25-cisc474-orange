import { z } from 'zod';
import { Pagination } from './queries';
import { UserRef } from './users';

// Reference DTO (lightweight relation embed)
export const AvailabilityRef = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  dayOfWeek: z.string(),
  startTime: z.string(),
  endTime: z.string(),
});
export type AvailabilityRef = z.infer<typeof AvailabilityRef>;

// Output DTO (API responses)
export const AvailabilityOut = z.object({
  id: z.string().uuid(),
  dayOfWeek: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  user: UserRef.optional(),
});
export type AvailabilityOut = z.infer<typeof AvailabilityOut>;

// Creation DTO (API request bodies)
export const AvailabilityCreateIn = z.object({
  userId: z.string().uuid(),
  dayOfWeek: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
});
export type AvailabilityCreateIn = z.infer<typeof AvailabilityCreateIn>;

// Update DTO (API request bodies)
export const AvailabilityUpdateIn = z.object({
  dayOfWeek: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
});
export type AvailabilityUpdateIn = z.infer<typeof AvailabilityUpdateIn>;

// Query DTO (API query parameters)
export const AvailabilitiesListFilter = Pagination.extend({
  userId: z.string().uuid().optional(),
  dayOfWeek: z.string().optional(),
});
export type AvailabilitiesListFilter = z.infer<typeof AvailabilitiesListFilter>;
