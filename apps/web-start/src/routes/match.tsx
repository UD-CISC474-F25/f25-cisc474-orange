import { createFileRoute } from '@tanstack/react-router'
import { UserOut } from '../../../../packages/api/src/users';
import { MatchOut } from '../../../../packages/api/src/matches';
import { useApiQuery } from '../integrations/api';
import { useAuth } from '../hooks/useAuth';

export const Route = createFileRoute('/match')({
  component: RouteComponent,
})

function RouteComponent() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const usersQuery = useApiQuery<Array<UserOut>>(['users'], '/users');
  const matchesQuery = useApiQuery<Array<MatchOut>>(['matches', 'me'], '/matches/me');

  const { data: users, error: usersError, showLoading: showUsersLoading } = usersQuery;
  const { data: existingMatches, showLoading: showMatchesLoading } = matchesQuery;

  if (showUsersLoading || showMatchesLoading || isAuthLoading) {
    return <div>Loading...</div>;
  }

  if (!currentUser) {
    return <div>Please log in</div>;
  }

  if (usersError) {
    return <div>Error loading users: {String(usersError)}</div>;
  }

  if (!currentUser.classes || !currentUser.availabilities) {
    return <div>Please add your classes and availability first</div>;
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
    return hours + (minutes / 60);
  }

  // Filter and calculate matches
  const potentialMatches = [];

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
      const sharedClasses = [];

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
            sharedClasses.push(userClass);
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
      const matchScore = (sharedClasses.length * 10) + availabilityOverlap;

      // Add to matches
      potentialMatches.push({
        id: user.id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        image: user.image,
        sharedClasses: sharedClasses,
        availabilityOverlap: availabilityOverlap,
        matchScore: matchScore
      });
    }
  }

  // Sort matches by score (highest first)
  potentialMatches.sort(function (a, b) {
    return b.matchScore - a.matchScore;
  });

  return (
    <div>
      <h1>Potential Matches</h1>
      <p>Found {potentialMatches.length} potential matches</p>
      <pre>{JSON.stringify(potentialMatches, null, 2)}</pre>
    </div>
  );
}