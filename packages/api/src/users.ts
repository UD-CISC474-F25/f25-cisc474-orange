import { z } from 'zod';
import { Pagination } from './queries';

// Reference DTOs (lightweight relation embeds)
export const UserRef = z.object({
    id: z.string().uuid(),
    name: z.string().nullable().optional(),
    email: z.string().email().nullable().optional(),
});
export type UserRef = z.infer<typeof UserRef>;

// Output DTOs (API responses)
export const UserOut = z.object({
    id: z.string().uuid(),
    name: z.string().nullable(),
    email: z.string().email().nullable(),
    emailVerified: z.boolean().nullable(),
    image: z.string().nullable().optional(),
    bio: z.string().nullable().optional(),
    classes: z.array(z.object({
        id: z.string(),
        classId: z.string(),
        class: z.object({
            id: z.string(),
            code: z.string(),
            title: z.string(),
        }),
    })).optional(),
    availabilities: z.array(z.object({
        id: z.string(),
        dayOfWeek: z.string(),
        startTime: z.string(),
        endTime: z.string(),
    })).optional(),
});
export type UserOut = z.infer<typeof UserOut>;

// Creation DTOs (API request bodies)
export const UserCreateIn = z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    emailVerified: z.boolean().nullable().optional(),
    image: z.string().nullable().optional(),
    bio: z.string().nullable().optional(),
});
export type UserCreateIn = z.infer<typeof UserCreateIn>;

// Update DTOs (API request bodies)
export const UserUpdateIn = z.object({
    name: z.string().min(1).optional().nullable(),
    email: z.string().email().optional().nullable(),
    emailVerified: z.boolean().nullable().optional(),
    image: z.string().nullable().optional(),
    bio: z.string().nullable().optional(),
});
export type UserUpdateIn = z.infer<typeof UserUpdateIn>;

// Query DTOs (API query parameters)
export const UsersListFilter = Pagination.extend({
    email: z.string().email().optional(),
    nameLike: z.string().optional(),
});
export type UsersListFilter = z.infer<typeof UsersListFilter>;