import { Link, createFileRoute } from '@tanstack/react-router';
import { useAuth0 } from '@auth0/auth0-react';
import LogoutButton from '../components/LogoutButton';
import {  useCurrentUser,useUserClasses } from '../integrations/api';

export const Route = createFileRoute('/home')({
  component: RouteComponent,
});

//name: user.name, email: user.email, emailVerified: user.emailVerified, image: user.image, bio: user.bio,

function RouteComponent() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth0();

  const {data: currentUser, showLoading: userLoading} = useCurrentUser();
  const userId = currentUser?.id ?? ''; // fallback to empty string

  const {data: courses, refetch, error, isLoadingError: coursesLoading } = useUserClasses(userId);

  if (isAuthLoading) {
    return <div> Auth Loading ...</div>;
  }
  if (userLoading) {
    return <div> User Loading ...</div>;
  }
  if (coursesLoading) {
    return <div> Classes Loading ...</div>;
  }
  console.log(currentUser?.id )
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Please log in...</div>
      </div>
    );
  }

if (courses == undefined){
  return "courses was undefined";
}
if (error) return <div>Error: {error.message}</div>;
const numC = courses.length > 0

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
              {currentUser?.image && (
                <div className="flex items-center gap-4">
                  <img
                    src={currentUser.image}
                    alt="Profile"
                    className="w-20 h-20 rounded-full border-4 border-cyan-400/50"
                  />
                </div>
              )}

            {/* User Details */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
              {currentUser?.name && (
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Name</p>
                  <p className="text-white font-medium">{currentUser.name}</p>
                </div>
              )}

              {currentUser?.email && (
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Email</p>
                  <p className="text-white font-medium">{currentUser.email}</p>
                </div>
              )}
              {currentUser?.bio && (
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Bio</p>
                  <p className="text-white font-medium">{currentUser.bio}</p>
                </div>
              )}
              {currentUser?.emailVerified !== undefined && (
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Email Verified</p>
                    <p className="text-white font-medium">
                      {currentUser?.emailVerified ? (
                        <span className="text-green-400">✓ Verified</span>
                      ) : (
                        <span className="text-yellow-400">⚠ Not Verified</span>
                      )}
                    </p>
                  </div>
                )}

              {!courses &&(
                <div className="bg-white/5 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-1">Courses</p>
                <p className="text-white font-medium">Please finish adding courses
                <a
                href="/profile"
                className="inline-block bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Complete Profile
              </a>
                </p>
              </div>
              )}
              {courses &&(
                <div className="bg-white/5 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-1">Courses</p>
                <p className="text-white font-medium">Coming Soon</p>
              </div>
              )}
              

              {/* Where availability would go */}
              <div className="bg-white/5 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-1">Availability</p>
                <p className="text-white font-medium">Coming Soon</p>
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
  );

}