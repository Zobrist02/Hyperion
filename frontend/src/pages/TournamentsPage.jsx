import { useEffect, useState } from 'react';
import { api } from '../api.js';

function formatStartDate(value) {
  if (!value) return 'Date not set';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

function TournamentsPage({
  canRegister,
  registeredTournamentIds,
  onRegistered,
  onViewDetails
}) {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [registeringId, setRegisteringId] = useState(null);
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadTournaments() {
      try {
        const data = await api('/api/v1/tournament/open');

        if (active) {
          setTournaments(data);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTournaments();

    return () => {
      active = false;
    };
  }, [refreshVersion]);

  function refreshTournaments() {
    setLoading(true);
    setError('');
    setRefreshVersion(version => version + 1);
  }

  async function registerForTournament(tournamentId) {
    setRegisteringId(tournamentId);
    setActionMessage('');

    try {
      await api('/api/v1/tournament/' + tournamentId + '/register', {
        method: 'POST'
      });

      await onRegistered();
      setActionMessage('Registration successful. The tournament is now in My tournaments.');
    } catch (requestError) {
      setActionMessage(requestError.message);
    } finally {
      setRegisteringId(null);
    }
  }

  const availableTournaments = canRegister
    ? tournaments.filter(
        tournament => !registeredTournamentIds.includes(tournament.id)
      )
    : tournaments;

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">COMPETE WITH YOUR COMMUNITY</div>
          <h1>Tournaments</h1>
          <p>Browse competitions that are open for registration.</p>
        </div>

        <button
          className="btn btn-outline-dark"
          onClick={refreshTournaments}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      {actionMessage && (
        <div className="alert alert-info" role="status">
          {actionMessage}
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          Could not load tournaments: {error}
        </div>
      )}

      {loading && (
        <div className="panel text-center py-4">
          Loading tournaments…
        </div>
      )}

      {!loading && !error && tournaments.length === 0 && (
        <section className="panel">
          <div className="empty-state">
            <div className="empty-mark">H</div>
            <strong>No open tournaments yet</strong>
            <p>Check back when an organizer opens a competition.</p>
          </div>
        </section>
      )}

      {!loading && !error && tournaments.length > 0 && availableTournaments.length === 0 && (
        <section className="panel">
          <div className="empty-state">
            <div className="empty-mark">H</div>
            <strong>You are registered for every open tournament</strong>
            <p>Your registered tournaments are available from My tournaments.</p>
          </div>
        </section>
      )}

      {!loading && !error && availableTournaments.length > 0 && (
        <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
          {availableTournaments.map(tournament => (
            <div className="col" key={tournament.id}>
              <TournamentCard
                tournament={tournament}
                canRegister={canRegister}
                isRegistering={registeringId === tournament.id}
                onRegister={() => registerForTournament(tournament.id)}
                onViewDetails={() => onViewDetails(tournament.id)}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function TournamentCard({
  tournament,
  canRegister,
  isRegistering,
  onRegister,
  onViewDetails
}) {
  return (
    <article className="panel h-100">
      <div className="d-flex justify-content-between align-items-start gap-3">
        <div>
          <div className="eyebrow">{tournament.game} · Tournament #{tournament.id}</div>
          <h2 className="h5 mt-2 mb-0">{tournament.title}</h2>
        </div>

        <span className="badge rounded-pill text-bg-info">
          {tournament.status}
        </span>
      </div>

      <hr />

      {tournament.status === 'COMPLETED' && tournament.winnerUsername && (
        <div className="alert alert-success py-2 mt-2 mb-3">Winner: <strong>{tournament.winnerUsername}</strong></div>
      )}

      <dl className="small mb-0">
        <div className="d-flex justify-content-between gap-3 mb-2">
          <dt className="text-secondary fw-normal">Format</dt>
          <dd className="mb-0 text-end">
            {String(tournament.format).replaceAll('_', ' ')}
          </dd>
        </div>

        <div className="d-flex justify-content-between gap-3 mb-2">
          <dt className="text-secondary fw-normal">Maximum players</dt>
          <dd className="mb-0">{tournament.maxPlayers}</dd>
        </div>

        <div className="d-flex justify-content-between gap-3">
          <dt className="text-secondary fw-normal">Starts</dt>
          <dd className="mb-0 text-end">
            {formatStartDate(tournament.startDate)}
          </dd>
        </div>
      </dl>

      <div className="d-flex gap-2 mt-3">
        <button
          className="btn btn-outline-dark flex-fill"
          onClick={onViewDetails}
        >
          View details
        </button>
        {canRegister && (
          <button
            className="btn btn-hyperion flex-fill"
            onClick={onRegister}
            disabled={isRegistering}
          >
            {isRegistering ? 'Registering…' : 'Register'}
          </button>
        )}
      </div>
    </article>
  );
}

export default TournamentsPage;



