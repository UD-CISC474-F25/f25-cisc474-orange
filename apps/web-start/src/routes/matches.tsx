import { createFileRoute, Link, useLocation } from '@tanstack/react-router'
import { useApiQuery, useApiMutation, CurrentUser } from '../integrations/api';
import { MatchOut, MatchesListFilter } from '../../../../packages/api/src/matches';

import { useAuth } from '../hooks/useAuth';

export const Route = createFileRoute('/matches')({ component: RouteComponent, })


function RouteComponent() {
  const {user: CurrentUser} = useAuth();
  const { data, isLoading, error } = useAllMatches();
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Loading matches...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 flex items-center justify-center">
        <div className="text-red-300 text-lg">
          Error loading matches: {error.message}
        </div>
      </div>
    );
  }
  console.log("matches", data);

  return(
  <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 pb-24">
  <div className="max-w-4xl mx-auto space-y-6">

    {/* Header */}
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
      <h1 className="text-3xl font-bold text-white mb-2">Your Matches</h1>
      <p className="text-gray-300">
        View matches from shared courses and availability
      </p>
    </div>

    {/* No Matches */}
    {data?.length === 0 && (
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-10 text-center">
        <p className="text-gray-300 text-lg mb-2">No matches yet</p>
        <p className="text-gray-500 text-sm">
          Once you share courses and availability with others, matches will appear here.
        </p>
      </div>
    )}

    {/* Matches List */}
    {data?.map((m) => {
      const otherUser = getOtherUser(m, CurrentUser?.id);

      return (
        <div
          key={m.id}
          className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 flex items-center justify-between shadow-xl"
        >
          {/* Info */}
          <div className="text-white space-y-1">
            <div className="text-lg font-semibold">
              {otherUser?.name ?? 'Unknown User'}
            </div>
            <div className="text-gray-300 text-sm">
              {m.class.title}
            </div>
            <div className="text-gray-500 text-xs">
              Match ID: {m.id}
            </div>
          </div>

          {/* Button */}
          <Link
            to="/chat/$matchId"
            params={{ matchId: m.id }}
            className="
              px-4 py-2 bg-linear-to-r from-cyan-500 to-blue-500
              text-white font-semibold rounded-lg shadow-lg
              hover:scale-105 transition-all
            "
          >
            Go to Chat
          </Link>
        </div>
      );
    })}
  </div>
</div>);
}

function useAllMatches() { return useApiQuery<Array<MatchOut>>(['matches', 'me'], '/matches/me', { method: 'GET', }); }
function getOtherUser(
  match: MatchOut | undefined,
  currentUserId: string | undefined,
) {
  if (!match || !currentUserId) return null;
  return match.initiator.id === currentUserId
    ? match.receiver
    : match.initiator;
}