import { createFileRoute } from '@tanstack/react-router';
import { useAuth0 } from '@auth0/auth0-react';
import { useCurrentUser } from "/Users/yugandharashinde/fallcisc474/f25-cisc474-orange/apps/web-start/src/integrations/api.ts"
import LogoutButton from '../components/LogoutButton';
import { useApiMutation } from '../integrations/api';
import { UserCreateIn, UserOut } from '../../../../packages/api/src/users';


export const Route = createFileRoute('/home')({
  component: RouteComponent,
});

function RouteComponent() {
  const { user, isAuthenticated, isLoading:isAuthLoading } = useAuth0();
  const { data: backendUser, showLoading } = useCurrentUser();


  if (isAuthLoading|| showLoading) {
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
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  Welcome back, {user?.name || 'User'}! 👋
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
                    className="w-20 h-20 rounded-full border-4 border-blue-400/50"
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

                {/* Where Courses would go */}
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Courses</p>
                  <p className="text-white font-medium">Coming Soon</p>
                </div>

                {/* Where availability would go */}
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Availability</p>
                  <p className="text-white font-medium">Coming Soon</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  );
}
