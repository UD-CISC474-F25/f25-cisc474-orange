import { z } from 'zod';
import { Pagination } from './queries';

// Reference DTOs (lightweight relation embeds)
export const ClassRef = z.object({
  id: z.string().uuid(),
  code: z.string(),
  title: z.string(),
});
export type ClassRef = z.infer<typeof ClassRef>;

// Output DTOs (API responses)
export const ClassOut = z.object({
  id: z.string().uuid(),
  code: z.string(),
  title: z.string(),
});
export type ClassOut = z.infer<typeof ClassOut>;

// Creation DTOs (API request bodies)
export const ClassCreateIn = z.object({
  code: z.string().min(2).max(20),
  title: z.string().min(1),
});
export type ClassCreateIn = z.infer<typeof ClassCreateIn>;

// Update DTOs (API request bodies)
export const ClassUpdateIn = z.object({
  code: z.string().min(2).max(20).optional(),
  title: z.string().min(1).optional(),
});
export type ClassUpdateIn = z.infer<typeof ClassUpdateIn>;

// Query DTOs (API query parameters)
export const ClassesListFilter = Pagination.extend({
  code: z.string().optional(),
  titleLike: z.string().optional(), // for filtering by partial title
});
export type ClassesListFilter = z.infer<typeof ClassesListFilter>;
