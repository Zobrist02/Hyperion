import { useEffect, useState } from 'react';
import { api } from '../api.js';
import StatCard from '../components/StatCard.jsx';

function PlayerDashboard({ onBrowse, onMatches, registeredTournamentIds = [] }) {
  const playerId = localStorage.getItem('hyperion.userId');
  const [tournaments, setTournaments] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api('/api/v1/tournament/open'), api('/api/v1/matches')])
      .then(([open, mine]) => {
        if (active) { setTournaments(open); setMatches(mine); setError(''); }
      })
      .catch(requestError => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const available = tournaments.filter(tournament => !registeredTournamentIds.includes(tournament.id)).length;
  const pending = matches.filter(match => {
    const myResult = String(match.player1Id) === playerId ? match.player1Result : match.player2Result;
    return !myResult && match.status !== 'COMPLETED';
  }).length;

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">PLAYER SPACE</div><h1>Your competition</h1><p>Find tournaments, follow your schedule, and report your match results.</p></div><button className="btn btn-hyperion" onClick={onBrowse}>Explore tournaments</button></div>
      {error && <div className="alert alert-danger" role="alert">Could not load dashboard data: {error}</div>}
      <section className="hero"><div className="hero-copy"><div className="hero-label"><span className="hero-dot" />PLAYER ARENA</div><h2>Find your next<br /><span>competition.</span></h2><p>Join an open tournament and make your way up the standings.</p><button className="btn btn-light" onClick={onBrowse}>Browse tournaments →</button></div><div className="hero-emblem" aria-hidden="true">P</div></section>
      <div className="section-heading"><div><div className="eyebrow">YOUR PLAYER SNAPSHOT</div><h2>At a glance</h2></div></div>
      <div className="row g-3">
        <StatCard icon="◈" title="Open tournaments" value={loading ? '…' : available} note="Available to join" />
        <StatCard icon="⚔" title="Your matches" value={loading ? '…' : matches.length} note="Assigned to you" />
        <StatCard icon="◷" title="Results to submit" value={loading ? '…' : pending} note="Matches awaiting your report" />
      </div>
      <section className="panel mt-3"><div className="panel-heading"><div><div className="eyebrow">YOUR SCHEDULE</div><h2>Match activity</h2></div><button className="text-button" onClick={onMatches}>View my matches →</button></div>
        {loading ? <div className="text-center text-secondary py-4">Loading your activity…</div> : matches.length === 0 ? <div className="empty-state"><div className="empty-mark">P</div><strong>Your next match will show here</strong><p>Register for a tournament to start building your match schedule.</p></div> : <div className="list-group list-group-flush">{matches.slice(0, 3).map(match => {
          const isPlayer1 = String(match.player1Id) === playerId;
          const opponent = isPlayer1 ? match.player2Username : match.player1Username;
          return <div className="list-group-item px-0 d-flex justify-content-between align-items-center gap-3" key={match.id}><div><strong>{opponent || 'Opponent'}</strong><div className="small text-secondary">Tournament #{match.tournamentId} · Round {match.roundNumber}</div></div><span className="badge rounded-pill text-bg-light">{String(match.status).replaceAll('_', ' ')}</span></div>;
        })}</div>}
      </section>
    </>
  );
}
export default PlayerDashboard;
