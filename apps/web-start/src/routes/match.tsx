import { createFileRoute } from '@tanstack/react-router';
import { UserOut } from '../../../../packages/api/src/users';
import { MatchOut, MatchCreateIn } from '../../../../packages/api/src/matches';
import { useApiMutation } from '../integrations/api';
import { useApiQuery } from '../integrations/api';
import { useAuth } from '../hooks/useAuth';

interface PotentialMatch {
  id: string;
  name: string;
  email: string;
  bio?: string;
  image?: string;
  sharedClasses: Array<{ classId: string; title?: string }>;
  availabilityOverlap: number;
  matchScore: number;
}

export const Route = createFileRoute('/match')({
  component: RouteComponent,
});

function RouteComponent() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const usersQuery = useApiQuery<Array<UserOut>>(['users'], '/users');
  const matchesQuery = useApiQuery<Array<MatchOut>>(
    ['matches', 'me'],
    '/matches/me',
  );

  // Create Match - MUST be at the top before any early returns
  const createMatch = useApiMutation<MatchCreateIn, MatchOut>({
    endpoint: () => ({
      path: '/matches',
      method: 'POST',
    }),
    invalidateKeys: [['matches', 'me']],
  });

  const {
    data: users,
    error: usersError,
    showLoading: showUsersLoading,
  } = usersQuery;
  const { data: existingMatches, showLoading: showMatchesLoading } =
    matchesQuery;

  if (showUsersLoading || showMatchesLoading || isAuthLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8">
          <p className="text-white text-xl">Please log in</p>
        </div>
      </div>
    );
  }

  if (usersError) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8">
          <p className="text-white text-xl">
            Error loading users: {String(usersError)}
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser.classes || !currentUser.availabilities) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8">
          <p className="text-white text-xl">
            Please add your classes and availability first
          </p>
        </div>
      </div>
    );
  }

  // Extract user IDs from existing matches
  const matchedUserIds = [];
  if (existingMatches) {
    for (let i = 0; i < existingMatches.length; i++) {
      const match = existingMatches[i];

      if (!match) {
        continue;
      }

      if (match.initiator && match.initiator.id === currentUser.id) {
        matchedUserIds.push(match.receiver.id);
      }

      if (match.receiver && match.receiver.id === currentUser.id) {
        matchedUserIds.push(match.initiator.id);
      }
    }
  }

  // Helper function to convert "HH:MM" to decimal hours
  function timeToHours(timeString: string): number {
    const parts = timeString.split(':');
    const hours = Number(parts[0]);
    const minutes = Number(parts[1] || 0);
    return hours + minutes / 60;
  }

  // Filter and calculate matches
  const potentialMatches: PotentialMatch[] = [];

  if (users) {
    for (let i = 0; i < users.length; i++) {
      const user = users[i];

      if (!user) {
        continue;
      }

      if (user.id === currentUser.id) {
        continue;
      }

      if (matchedUserIds.includes(user.id)) {
        continue;
      }

      if (!user.classes || !user.availabilities) {
        continue;
      }

      // Find shared classes
      const sharedClasses: Array<{ classId: string; title?: string }> = [];

      for (let j = 0; j < user.classes.length; j++) {
        const userClass = user.classes[j];

        if (!userClass) {
          continue;
        }

        for (let k = 0; k < currentUser.classes.length; k++) {
          const myClass = currentUser.classes[k];

          if (!myClass) {
            continue;
          }

          if (userClass.classId === myClass.classId) {
            sharedClasses.push({
              classId: userClass.classId,
              title: userClass.class?.title ?? undefined,
            });
            break;
          }
        }
      }

      if (sharedClasses.length === 0) {
        continue;
      }

      // Calculate availability overlap
      let availabilityOverlap = 0;

      for (let m = 0; m < currentUser.availabilities.length; m++) {
        const myAvail = currentUser.availabilities[m];

        if (!myAvail) {
          continue;
        }

        for (let n = 0; n < user.availabilities.length; n++) {
          const theirAvail = user.availabilities[n];

          if (!theirAvail) {
            continue;
          }

          if (myAvail.dayOfWeek === theirAvail.dayOfWeek) {
            const myStart = timeToHours(myAvail.startTime);
            const myEnd = timeToHours(myAvail.endTime);
            const theirStart = timeToHours(theirAvail.startTime);
            const theirEnd = timeToHours(theirAvail.endTime);

            const overlapStart = Math.max(myStart, theirStart);
            const overlapEnd = Math.min(myEnd, theirEnd);
            const overlap = overlapEnd - overlapStart;

            if (overlap > 0) {
              availabilityOverlap = availabilityOverlap + overlap;
            }
          }
        }
      }

      if (availabilityOverlap === 0) {
        continue;
      }

      // Calculate match score
      const matchScore = sharedClasses.length * 10 + availabilityOverlap;

      // Add to matches
      potentialMatches.push({
        id: user.id,
        name: user.name ?? 'Unknown User',
        email: user.email ?? 'No email',
        bio: user.bio ?? undefined,
        image: user.image ?? undefined,
        sharedClasses: sharedClasses,
        availabilityOverlap: availabilityOverlap,
        matchScore: matchScore,
      });
    }
  }

  // Sort matches by score (highest first)
  potentialMatches.sort(function (a, b) {
    return b.matchScore - a.matchScore;
  });

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 pb-24">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
          <h1 className="text-3xl font-bold text-white mb-2">
            Find Your Study Partner 🎓
          </h1>
          <p className="text-gray-300">
            {potentialMatches.length} potential match
            {potentialMatches.length !== 1 ? 'es' : ''} found
          </p>
        </div>

        {/* Matches Grid */}
        {potentialMatches.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-12 text-center">
            <p className="text-gray-300 text-lg mb-4">
              No matches found yet 😔
            </p>
            <p className="text-gray-400 text-sm">
              Try adding more classes or availability to find study partners!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {potentialMatches.map((match) => (
              <div
                key={match.id}
                className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6 hover:bg-white/15 transition-all duration-200 transform hover:scale-105"
              >
                {/* Profile Header */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-linear-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-white text-2xl font-bold border-4 border-cyan-400/50">
                    {match.image ? (
                      <img
                        src={match.image}
                        alt={match.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      match.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-white text-lg">
                      {match.name}
                    </h3>
                    <p className="text-gray-400 text-sm">{match.email}</p>
                  </div>
                </div>

                {/* Bio */}
                {match.bio && (
                  <div className="bg-white/5 rounded-lg p-3 mb-4">
                    <p className="text-gray-300 text-sm line-clamp-2">
                      {match.bio}
                    </p>
                  </div>
                )}

                {/* Match Score */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Match Score</span>
                    <span className="text-cyan-400 font-bold">
                      {match.matchScore.toFixed(0)}
                    </span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div
                      className="bg-linear-to-r from-cyan-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min((match.matchScore / 100) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Shared Classes */}
                <div className="mb-4">
                  <h4 className="text-gray-400 text-sm font-medium mb-2">
                    Shared Classes ({match.sharedClasses.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {match.sharedClasses.slice(0, 3).map((cls, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-xs font-semibold rounded-lg border border-cyan-500/30"
                      >
                        {cls.title}
                      </span>
                    ))}
                    {match.sharedClasses.length > 3 && (
                      <span className="px-3 py-1 bg-white/10 text-gray-300 text-xs rounded-lg">
                        +{match.sharedClasses.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Availability */}
                <div className="bg-white/5 rounded-lg p-3 mb-4">
                  <p className="text-gray-400 text-sm">
                    <span className="text-white font-semibold">
                      {match.availabilityOverlap.toFixed(1)} hours
                    </span>{' '}
                    of overlap
                  </p>
                </div>

                {/* Connect Button */}
                <button
                  onClick={() => {
                    const classId = match.sharedClasses?.[0]?.classId;
                    if (!classId) {
                      return;
                    }
                    createMatch.mutate({
                      receiverId: match.id,
                      initiatorId: currentUser.id,
                      classId: classId,
                    });
                  }}
                  className="w-full px-4 py-2 bg-linear-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  Connect
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div >
  );
}
