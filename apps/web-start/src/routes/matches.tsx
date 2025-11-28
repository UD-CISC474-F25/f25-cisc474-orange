import { createFileRoute, Link, useLocation } from '@tanstack/react-router'
import { useApiQuery, useApiMutation, CurrentUser } from '../integrations/api';
import { MatchOut, MatchesListFilter } from '../../../../packages/api/src/matches';
export const Route = createFileRoute('/matches')({ component: RouteComponent, })

function useAllMatches() { return useApiQuery<Array<MatchOut>>(['matches', 'me'], '/matches/me', { method: 'GET', }); }
function RouteComponent() {
  const { data, isLoading, error } = useAllMatches();
  if (isLoading)
    return <div>Loading...</div>;
  if (error)
    return <div>Error loading matches {error.message} </div>;
  console.log("matches", data);
  return (
    <div>
      <h1>Your Matches</h1>
      {data?.length === 0 && <div>No matches yet.</div>}
      {data?.map((m) =>
      (<div key={m.id} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '8px' }} >
        <div>Match ID: {m.id}</div>
        <div>With: {m.initiator.name || m.receiver.name}</div>
        <div>Class: {m.class.title}</div>

        <Link to="/chat/$matchId" params={{ matchId: m.id }} style={{ color: 'blue', textDecoration: 'underline' }} > Go to Chat </Link>
      </div>))}

    </div>)
}