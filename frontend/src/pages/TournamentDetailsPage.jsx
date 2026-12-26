import { useEffect, useState } from 'react';
import { api } from '../api.js';

function formatDate(value) {
  if (!value) return 'Date not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function formatEnum(value) {
  if (!value) return 'Not set';
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, letter => letter.toUpperCase());
}

function TournamentDetailsPage({ tournamentId, isRegistered, canRegister, isOrganizer, onBack }) {
  const [tournament, setTournament] = useState(null);
  const [standings, setStandings] = useState([]);
  const [registeredPlayers, setRegisteredPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [standingsLoading, setStandingsLoading] = useState(true);
  const [playersLoading, setPlayersLoading] = useState(isOrganizer);
  const [error, setError] = useState('');
  const [standingsError, setStandingsError] = useState('');
  const [playersError, setPlayersError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await api('/api/v1/tournament/' + tournamentId);
        if (active) { setTournament(data); setError(''); }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [tournamentId]);

  useEffect(() => {
    let active = true;
    async function loadStandings() {
      try {
        const data = await api('/api/v1/tournament/' + tournamentId + '/standings');
        if (active) { setStandings(data); setStandingsError(''); }
      } catch (requestError) {
        if (active) setStandingsError(requestError.message);
      } finally { if (active) setStandingsLoading(false); }
    }
    loadStandings();
    return () => { active = false; };
  }, [tournamentId]);

  useEffect(() => {
    if (!isOrganizer) return undefined;
    let active = true;
    async function loadPlayers() {
      try {
        const data = await api('/api/v1/tournament/' + tournamentId + '/participants');
        if (active) { setRegisteredPlayers(data); setPlayersError(''); }
      } catch (requestError) {
        if (active) setPlayersError(requestError.message);
      } finally { if (active) setPlayersLoading(false); }
    }
    loadPlayers();
    return () => { active = false; };
  }, [tournamentId, isOrganizer]);

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">TOURNAMENT INFORMATION · #{tournamentId}</div><h1>{tournament?.title || 'Tournament details'}</h1><p>Details, registered players, and current standings.</p></div><button className="btn btn-outline-dark" onClick={onBack}>← Back</button></div>
      {loading && <section className="panel text-center py-4">Loading tournament details…</section>}
      {error && <div className="alert alert-danger" role="alert">Could not load tournament details: {error}</div>}
      {!loading && !error && tournament && <section className="panel mb-3">
        <div className="d-flex justify-content-between align-items-start gap-3"><div><div className="eyebrow">Tournament #{tournament.id} · {tournament.game}</div><h2 className="h4 mt-2">{tournament.title}</h2></div><span className="badge rounded-pill text-bg-info">{formatEnum(tournament.status)}</span></div>
        <p className="text-secondary">{isRegistered ? 'You are registered for this tournament.' : canRegister ? 'Review the tournament details before registering.' : 'Tournament details and current status.'}</p>
        <hr />
        <dl className="row small mb-0"><dt className="col-sm-4 text-secondary fw-normal">Game</dt><dd className="col-sm-8">{tournament.game}</dd><dt className="col-sm-4 text-secondary fw-normal">Format</dt><dd className="col-sm-8">{formatEnum(tournament.format)}</dd><dt className="col-sm-4 text-secondary fw-normal">Maximum players</dt><dd className="col-sm-8">{tournament.maxPlayers}</dd><dt className="col-sm-4 text-secondary fw-normal">Starts</dt><dd className="col-sm-8">{formatDate(tournament.startDate)}</dd><dt className="col-sm-4 text-secondary fw-normal">Created</dt><dd className="col-sm-8">{formatDate(tournament.createdAt)}</dd></dl>
      </section>}

      {isOrganizer && <section className="panel mb-3">
        <div className="panel-heading"><div><div className="eyebrow">ROSTER</div><h2>Registered players</h2></div><span className="badge rounded-pill text-bg-light">{playersLoading ? '…' : registeredPlayers.length + ' players'}</span></div>
        {playersLoading ? <div className="text-center text-secondary py-4">Loading registered players…</div> : playersError ? <div className="alert alert-danger mb-0">Could not load registered players: {playersError}</div> : registeredPlayers.length === 0 ? <div className="empty-state"><div className="empty-mark">P</div><strong>No players registered yet</strong><p>Player registrations will appear here.</p></div> : <div className="table-responsive"><table className="table align-middle mb-0"><thead><tr><th scope="col">Player</th><th scope="col">Player ID</th><th scope="col">Registered</th></tr></thead><tbody>{registeredPlayers.map(player => <tr key={player.playerId}><td><strong>{player.username}</strong></td><td>{player.playerId}</td><td>{formatDate(player.joinedAt)}</td></tr>)}</tbody></table></div>}
      </section>}

      <section className="panel">
        <div className="panel-heading"><div><div className="eyebrow">TOURNAMENT LEADERBOARD</div><h2>Standings</h2></div><span className="small text-secondary">Ranked by points</span></div>
        {standingsLoading ? <div className="text-center text-secondary py-4">Loading standings…</div> : standingsError ? <div className="alert alert-danger mb-0">Could not load standings: {standingsError}</div> : standings.length === 0 ? <div className="empty-state"><div className="empty-mark">#</div><strong>No standings yet</strong><p>Players and results will appear here once they are registered and matches are completed.</p></div> : <div className="table-responsive"><table className="table align-middle mb-0"><thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col" className="text-end">Played</th><th scope="col" className="text-end">Wins</th><th scope="col" className="text-end">Draws</th><th scope="col" className="text-end">Losses</th><th scope="col" className="text-end">Points</th></tr></thead><tbody>{standings.map(player => <tr key={player.playerId}><td><strong>#{player.rank}</strong></td><td>{player.username}</td><td className="text-end">{player.matchesPlayed}</td><td className="text-end">{player.wins}</td><td className="text-end">{player.draws}</td><td className="text-end">{player.losses}</td><td className="text-end"><strong>{player.points}</strong></td></tr>)}</tbody></table></div>}
      </section>
    </>
  );
}
export default TournamentDetailsPage;
