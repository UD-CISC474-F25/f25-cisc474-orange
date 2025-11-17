import { useAuth0 } from '@auth0/auth0-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AvailabilityCreateIn, AvailabilityOut, AvailabilityUpdateIn, ClassCreateIn, ClassOut, UserClassCreateIn, UserClassOut, UserUpdateIn } from '@repo/api';

const BASE_URL = import.meta.env.VITE_BACKEND_URL as string;
const AUDIENCE = import.meta.env.VITE_AUTH0_AUDIENCE as string;

type Json = Record<string, unknown> | Array<unknown>;

class RedirectingForAuthError extends Error {
  constructor() {
    super('redirecting-for-auth');
    this.name = 'RedirectingForAuthError';
  }
}

/** Shared client: get a token safely and make an authorized request */
export function useApiClient() {
  const {
    getAccessTokenSilently,
    loginWithRedirect,
    isAuthenticated,
    isLoading: isAuthLoading,
  } = useAuth0();

  const getToken = async (scope?: string) => {
    try {
      return await getAccessTokenSilently({
        authorizationParams: { audience: AUDIENCE, scope },
      });
    } catch (e: any) {
      if (e?.error === 'consent_required' || e?.error === 'login_required') {
        await loginWithRedirect({
          authorizationParams: { audience: AUDIENCE, scope, prompt: 'consent' },
          appState: { returnTo: window.location.pathname },
        });
        // After redirect, the component re-mounts and the next call will succeed.
        throw new RedirectingForAuthError();
      }
      throw e;
    }
  };

  const request = async <T = unknown>(
    path: string,
    init: RequestInit & { scope?: string } = {},
  ): Promise<T> => {
    const token = await getToken(init.scope);
    const res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return (await res.json()) as T;
  };

  return { request, isAuthenticated, isAuthLoading };
}

export function useApiQuery<T>(
  queryKey: ReadonlyArray<unknown>,
  path: string,
  init: RequestInit & { scope?: string } = {},
) {
  const { request, isAuthenticated, isAuthLoading } = useApiClient();
  const isEnabled = isAuthenticated && !isAuthLoading;
  const q = useQuery({
    queryKey,
    queryFn: () => request<T>(path, init),
    enabled: isEnabled,
    retry(failureCount, error) {
      if (error instanceof RedirectingForAuthError) return false;
      return failureCount < 3;
    },
    // Some potential optimizations you can experiment with
    // staleTime: 60_000, // avoid immediate refetches
    // refetchOnWindowFocus: false, // avoid focus-triggered flicker
    // placeholderData: (prev) => prev, // keep old data during refetch
  });
  const isAuthPending = isAuthLoading || !isAuthenticated;
  const showLoading = isAuthPending || q.isLoading || q.isFetching;

  return {
    ...q,
    isAuthPending,
    showLoading,
    isEnabled,
  };
}

export function useApiMutation<TInput extends Json, TOutput = unknown>(opts?: {
  /** Default scope for the token when mutating */
  scope?: string;
  /** Optionally compute the request per-variables */
  endpoint?: (variables: TInput) => { path: string; method?: string };
  /** Fallback endpoint if you don’t need variables to build it */
  path?: string;
  method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** Query keys to invalidate after success */
  invalidateKeys?: ReadonlyArray<Array<unknown>>;
}) {
  const { request } = useApiClient();
  const qc = useQueryClient();

  return useMutation<TOutput, Error, TInput>({
    mutationFn: async (variables) => {
      const endpointResult = opts?.endpoint?.(variables) ?? { path: opts?.path, method: opts?.method ?? 'POST' };
      if (!endpointResult.path) throw new Error('Path is required for useApiMutation');

      const { path, method } = endpointResult;
      return await request<TOutput>(path, {
        method,
        body: JSON.stringify(variables),
        scope: opts?.scope,
      });
    },
    retry(failureCount, error) {
      // Don’t retry while we’re redirecting; the page will reload anyway
      if (error instanceof RedirectingForAuthError) return false;
      return failureCount < 3;
    },
    onSuccess: async () => {
      if (opts?.invalidateKeys) {
        await Promise.all(
          opts.invalidateKeys.map((k) => qc.invalidateQueries({ queryKey: k })),
        );
      }
    },
  });
}

export type CurrentUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  emailVerified?: Date | null;
  bio?: string | null;
  image?: string | null;
  classes?: Array<{
    id: string;
    classId: string;
    class: {
      id: string;
      code: string;
      title: string;
    };
  }>;
  availabilities?: Array<{
    id: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
  }>;
};


export function useCurrentUser(opts?: { scope?: string }) {
  return useApiQuery<CurrentUser>(['users', 'me'], '/users/me', {
    // pass through an optional scope if your API requires it
    scope: opts?.scope,
    // You can uncomment any of these if you want the same perf tweaks everywhere:
    // staleTime: 60_000,
    // refetchOnWindowFocus: false,
    // placeholderData: (prev) => prev,
  });
}
// Update the current user profile might not use
export function useUpdateUser() {
  return useApiMutation<UserUpdateIn, CurrentUser>({
    endpoint: () => ({ path: '/users/me', method: 'PATCH' }),
    invalidateKeys: [['users', 'me']],
  });
}

export const useClasses = () => useApiQuery<Array<ClassOut>>(['classes'], '/classes');

export const useCreateClass = () =>
  useApiMutation<ClassCreateIn, ClassOut>({
    path: '/classes',
    method: 'POST',
  });

  export const useUserClasses = (userId: string, options?: any) =>
    useApiQuery<Array<UserClassOut>>(
      ['userClasses', userId],
      `/user-classes/me?userId=${userId}`,
      options
    );
export const useAddClassToUser = () =>
  useApiMutation<UserClassCreateIn, UserClassOut>({
    path: '/user-classes',
    method: 'POST',
  });
  export const useDeleteUserClass = () =>
    useApiMutation<{ id: string }, void>({
      endpoint: (variables) => ({
        path: `/user-classes/${variables.id}`,
        method: 'DELETE',
      }),
      invalidateKeys: [['userClasses']],
    });
  export const useCreateAvailability = () =>
    useApiMutation<Omit<AvailabilityCreateIn, 'userId'>, AvailabilityOut>({
      endpoint: () => ({
        path: '/availabilities',
        method: 'POST',
      }),
      invalidateKeys: [['availabilities']],
    });
  
  // UPDATE availability
  export const useUpdateAvailability = () =>
    useApiMutation<AvailabilityUpdateIn & { id: string }, AvailabilityOut>({
      endpoint: (variables) => ({
        path: `/availabilities/${variables.id}`,
        method: 'PATCH',
      }),
      invalidateKeys: [['availabilities']],
    });
  
  // DELETE availability
  export const useDeleteAvailability = () =>
    useApiMutation<{ id: string }, void>({
      endpoint: (variables) => ({
        path: `/availabilities/${variables.id}`,
        method: 'DELETE',
      }),
      invalidateKeys: [['availabilities']],
    });


 















