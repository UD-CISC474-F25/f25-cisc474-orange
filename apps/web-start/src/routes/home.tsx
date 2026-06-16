import { useEffect } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useAuth0 } from '@auth0/auth0-react';
import { UserCreateIn, UserOut } from '../../../../packages/api/src/users';
import { useApiMutation } from '../integrations/api';
import { useAuth } from '../hooks/useAuth';

export const Route = createFileRoute('/home')({
    component: RouteComponent,
});

function RouteComponent() {
    const navigate = useNavigate();
    const { user: auth0User, isLoading: authLoading, } = useAuth0();
    const { user: dbUser, isLoading: dbLoading } = useAuth();

    // Mutation to create the user in DB
    const createProfile = useApiMutation<UserCreateIn, UserOut>({
        endpoint: () => ({
            path: '/users/me',
            method: 'PATCH',
        }),
        invalidateKeys: [['users', 'me']],
    });

    useEffect(() => {
        // Wait until both auth0 AND db hooks finish loading
        if (authLoading || dbLoading) return;

        // No auth0 user? Something is wrong → send to login
        if (!auth0User) {
            navigate({ to: '/' });
            return;
        }

        // If DB user exists go to profile
        if (dbUser?.email) {
            navigate({ to: '/profile' });
            return;
        }

        // If DB user does NOT exist create them
        (async () => {
            try {
                await createProfile.mutateAsync(
                    {
                        email: auth0User.email ?? '',
                        name: auth0User.name ?? '',
                        image: auth0User.picture ?? '',
                        //emailVerified: auth0User.email_verified ?? false,
                    },
                );
                navigate({ to: '/profile' });
            } catch (err) {
                console.error('Failed to create user:', err);
            }
        })();
    }, [authLoading, dbLoading, auth0User, dbUser]);

    return <div>Waking up server... The backend is hosted on Render's free tier and may take 1-2 minutes to wake up after being idle.</div>;
}
