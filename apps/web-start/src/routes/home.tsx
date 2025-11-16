import { createFileRoute } from '@tanstack/react-router';
import LogoutButton from '../components/LogoutButton';
import { useAuth0 } from '@auth0/auth0-react';
import { useApiMutation } from '../integrations/api';
import { UserCreateIn, UserOut } from '../../../../packages/api/src/users';
import { useAuth } from '../hooks/useAuth';
import { useEffect } from 'react';

export const Route = createFileRoute('/home')({
    component: RouteComponent,
});

function RouteComponent() {
    const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth0();
    const { user: dbUser, isLoading: isDbLoading } = useAuth();

    const createProfile = useApiMutation<UserCreateIn, UserOut>({
        endpoint: (variables) => ({
            path: '/users/me',
            method: 'PATCH',
        }),
        invalidateKeys: [['users', 'me']],
    });

    // Create user in database if there isn't one yet
    useEffect(() => {
        if (isAuthenticated && user && !dbUser) {
            createProfile.mutate({
                name: user.name || '',
                email: user.email || '',
                image: user.picture || '',
            });
        }
    }, [isAuthenticated, user, dbUser]);

    if (isAuthLoading || isDbLoading) {
        return (
            <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }


    return (
        isAuthenticated && (
            <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
                <div className="max-w-4xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-white mb-2">
                                    Welcome back,{' '}
                                    <span className="bg-linear-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
                                        {user?.name || 'User'}
                                    </span>
                                    ! 👋
                                </h1>
                                <p className="text-gray-300">Here's your profile information</p>
                            </div>
                            <LogoutButton />
                        </div>
                    </div>

                    {/* User Info Card */}
                    <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
                        <h2 className="text-xl font-bold text-white mb-4">
                            Profile Details
                        </h2>
                        <div className="space-y-4">
                            {/* Profile Picture */}
                            {user?.picture && (
                                <div className="flex items-center gap-4">
                                    <img
                                        src={user.picture}
                                        alt="Profile"
                                        className="w-20 h-20 rounded-full border-4 border-cyan-400/50"
                                    />
                                </div>
                            )}

                            {/* User Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {user?.name && (
                                    <div className="bg-white/5 rounded-lg p-4">
                                        <p className="text-gray-400 text-sm mb-1">Name</p>
                                        <p className="text-white font-medium">{user.name}</p>
                                    </div>
                                )}

                                {user?.email && (
                                    <div className="bg-white/5 rounded-lg p-4">
                                        <p className="text-gray-400 text-sm mb-1">Email</p>
                                        <p className="text-white font-medium">{user.email}</p>
                                    </div>
                                )}

                                {user?.nickname && (
                                    <div className="bg-white/5 rounded-lg p-4">
                                        <p className="text-gray-400 text-sm mb-1">Nickname</p>
                                        <p className="text-white font-medium">{user.nickname}</p>
                                    </div>
                                )}

                                {user?.email_verified !== undefined && (
                                    <div className="bg-white/5 rounded-lg p-4">
                                        <p className="text-gray-400 text-sm mb-1">Email Verified</p>
                                        <p className="text-white font-medium">
                                            {user.email_verified ? (
                                                <span className="text-green-400">✓ Verified</span>
                                            ) : (
                                                <span className="text-yellow-400">⚠ Not Verified</span>
                                            )}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Raw JSON (for debugging) */}
                            <details className="mt-6">
                                <summary className="text-gray-400 cursor-pointer hover:text-white transition-colors">
                                    View Raw Data
                                </summary>
                                <pre className="mt-4 bg-black/30 rounded-lg p-4 overflow-auto text-gray-300 text-sm">
                                    {JSON.stringify(user, null, 2)}
                                </pre>
                            </details>
                        </div>
                    </div>
                </div>
            </div>
        )
    );
}
