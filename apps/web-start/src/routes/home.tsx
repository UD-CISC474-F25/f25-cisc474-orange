import { createFileRoute } from '@tanstack/react-router';
import { useAuth0 } from '@auth0/auth0-react';
import LogoutButton from '../components/LogoutButton';
import { useApiMutation, useCurrentUser } from '../integrations/api';
import { UserCreateIn, UserOut } from '../../../../packages/api/src/users';


export const Route = createFileRoute('/home')({
  component: RouteComponent,
});

function RouteComponent() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth0();
  const { data: currentUser, showLoading, isError, error } = useCurrentUser();
  console.log('Current User:', currentUser);
  console.log('id', currentUser?.id);
  console.log('isAuthLoading', isAuthLoading)
  console.log('isErr', isError)
  console.log('error', error)
  if (isAuthLoading || showLoading) {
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
                  Welcome back, {currentUser?.name || 'User'}! 👋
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
                {/*
                {user?.name && (
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Name</p> 
                     <p className="text-white font-medium">{currentUser.name}</p>
                  </div>
                )}

                {user?.email && (
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Email</p>
                    <p className="text-white font-medium">{currentUser.email}</p>
                  </div>
                )}/*}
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
        <div> /* Send users to finish their profile */
          {!currentUser?.name && (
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
      ));
    
}

