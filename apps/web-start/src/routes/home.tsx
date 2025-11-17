import { useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import LogoutButton from '../components/LogoutButton';
import { useAuth0 } from '@auth0/auth0-react';
import { UserCreateIn, UserOut } from '../../../../packages/api/src/users';
import {AvailabilityOut} from '../../../../packages/api/src/availabilities';
import { useApiMutation, useApiQuery } from '../integrations/api';
 
import { useAuth } from '../hooks/useAuth';

export const Route = createFileRoute('/home')({
  component: RouteComponent,
    
});

function RouteComponent() {
  const { user, isAuthenticated, isLoading } = useAuth0();
    
    const { user: dbUser, isLoading: isDbLoading } = useAuth();

  const createProfile = useApiMutation<UserCreateIn, UserOut>({
    endpoint: (variables) => ({
      path: '/users/me',
      method: 'PATCH',
    }),
    invalidateKeys: [['users', 'me']],
  });
  const { data: availabilities, isLoading: loadingAvailabilities } = useApiQuery<Array<AvailabilityOut>>(['availabilities'], '/availabilities/me');


  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }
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

  return (

    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Welcome back,{' '}
                <span className="bg-linear-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
                  {dbUser?.name || 'User'}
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
            {dbUser?.image && (
              <div className="flex items-center gap-4">
                <img
                  src={dbUser.image}
                  alt="Profile"
                  className="w-20 h-20 rounded-full border-4 border-cyan-400/50"
                />
              </div>
            )}

            {/* User Details */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {dbUser?.name && (
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Name</p>
                  <p className="text-white font-medium">{dbUser.name}</p>
                </div>
              )}

              {dbUser?.email && (
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Email</p>
                  <p className="text-white font-medium">{dbUser.email}</p>
                </div>
              )}
              {dbUser?.bio && (
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Bio</p>
                  <p className="text-white font-medium">{dbUser.bio}</p>
                </div>
              )}
              {dbUser?.emailVerified !== undefined && (
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Email Verified</p>
                  <p className="text-white font-medium">
                    {dbUser?.emailVerified ? (
                      <span className="text-green-400">✓ Verified</span>
                    ) : (
                      <span className="text-yellow-400">⚠ Not Verified</span>
                    )}
                  </p>
                </div>
              )}

              <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
                <h2 className="text-2xl font-bold text-white mb-4">Your Courses</h2>

                {dbUser?.classes && dbUser.classes.length > 0 ? (
                  <div className="space-y-3">
                    {dbUser.classes.map((uclass) => (
                      <div
                        key={uclass.id}
                        className="bg-white/5 rounded-lg p-4 text-white"
                      >
                        {uclass.class && (
                          <>
                            <span className="font-semibold">{uclass.class.code}</span>
                            <span className="text-gray-400">{uclass.class.title}</span>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-400">You have not joined any classes yet.</div>
                )}
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
                <h2 className="text-2xl font-bold text-white mb-4">Your Avaliablities</h2>

              {availabilities?.map((a) => {
                if (!a.dayOfWeek || !a.startTime || !a.endTime) return null;

                return (
                  
                    
                  <div
                    key={a.id}
                    className="bg-white/5 rounded-lg p-4 text-white space-y-1"
                  >
                    <div className="font-semibold">{a.dayOfWeek}</div>
                    <div className="text-gray-300 text-sm">
                      {a.startTime} → {a.endTime}
                    </div>
                  </div>

                );
                
              })}
                                </div>
            </div>
          </div>
        </div>
        <details className="mt-6">
          <summary className="text-gray-400 cursor-pointer hover:text-white transition-colors">
            View Raw Data
          </summary>
          <pre className="mt-4 bg-black/30 rounded-lg p-4 overflow-auto text-gray-300 text-sm">
            {JSON.stringify(user, null, 2)}
          </pre>
        </details>
        <div>
          {!dbUser?.name && (
            <div className="bg-red-600/20 backdrop-blur-lg rounded-2xl shadow-2xl border border-red-400/30 p-6">
              <h2 className="text-xl font-bold text-red-300 mb-2">
                Complete Your Profile
              </h2>
              <p className="text-red-200 mb-4">
                It looks like you haven't completed your profile yet. Please
                take a moment to add your name and any other relevant
                information.
              </p>
              <a
                href="/profile"
                className="inline-block bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Complete Profile
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );

}
