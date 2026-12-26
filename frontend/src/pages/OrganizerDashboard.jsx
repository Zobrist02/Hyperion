import { useEffect, useState } from 'react';
import { api } from '../api.js';
import StatCard from '../components/StatCard.jsx';

function OrganizerDashboard({ onOpenTournaments, onBrowse, onReviewMatches }) {
  const [tournaments, setTournaments] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api('/api/v1/tournament'), api('/api/v1/matches/organizer/conflicts')])
      .then(([owned, pending]) => {
        if (active) { setTournaments(owned); setConflicts(pending); setError(''); }
      })
      .catch(requestError => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const upcoming = tournaments.filter(tournament => tournament.status === 'OPEN').length;
  const recent = tournaments.slice(0, 3);

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">ORGANIZER SPACE</div><h1>Run your competitions</h1><p>Create tournaments, manage their progress, and keep an eye on match results.</p></div><button className="btn btn-hyperion" onClick={onOpenTournaments}>+ Manage tournaments</button></div>
      {error && <div className="alert alert-danger" role="alert">Could not load dashboard data: {error}</div>}
      <section className="hero"><div className="hero-copy"><div className="hero-label"><span className="hero-dot" />ORGANIZER ARENA</div><h2>Bring your<br /><span>community together.</span></h2><p>Set up the competition and give your players a place to prove themselves.</p><button className="btn btn-light" onClick={onOpenTournaments}>Open organizer workspace →</button></div><div className="hero-emblem" aria-hidden="true">O</div></section>
      <div className="section-heading"><div><div className="eyebrow">YOUR EVENTS</div><h2>Organizer snapshot</h2></div></div>
      <div className="row g-3">
        <StatCard icon="▦" title="Hosted tournaments" value={loading ? '…' : tournaments.length} note="Created by you" />
        <StatCard icon="◷" title="Open tournaments" value={loading ? '…' : upcoming} note="Registration open" />
        <StatCard icon="!" title="Match conflicts" value={loading ? '…' : conflicts.length} note="Results needing review" />
      </div>
      <section className="panel mt-3"><div className="panel-heading"><div><div className="eyebrow">ORGANIZER TOOLS</div><h2>Your tournaments</h2></div><div className="d-flex gap-3"><button className="text-button" onClick={onReviewMatches}>Review conflicts →</button><button className="text-button" onClick={onBrowse}>Browse →</button></div></div>
        {loading ? <div className="text-center text-secondary py-4">Loading organizer activity…</div> : recent.length === 0 ? <div className="empty-state"><div className="empty-mark">O</div><strong>Your organizer workspace is ready</strong><p>Create and manage your tournaments from the organizer section.</p></div> : <div className="list-group list-group-flush">{recent.map(tournament => <div className="list-group-item px-0 d-flex justify-content-between align-items-center gap-3" key={tournament.id}><div><strong>{tournament.title}</strong><div className="small text-secondary">{tournament.game} · Starts {tournament.startDate ? new Date(tournament.startDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'not set'}</div></div><span className="badge rounded-pill text-bg-light">{String(tournament.status).replaceAll('_', ' ')}</span></div>)}</div>}
      </section>
    </>
  );
}
export default OrganizerDashboard;


