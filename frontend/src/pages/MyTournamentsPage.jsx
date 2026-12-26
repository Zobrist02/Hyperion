import { useState } from 'react';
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

function MyTournamentsPage({ tournaments, onViewDetails, onLeave }) {
  const [leavingId, setLeavingId] = useState(null);
  const [error, setError] = useState('');

  async function leaveTournament(tournament) {
    const confirmed = window.confirm(
      'Leave "' + tournament.title + '"?'
    );

    if (!confirmed) return;

    setLeavingId(tournament.id);
    setError('');

    try {
      await api('/api/v1/tournament/' + tournament.id + '/register', {
        method: 'DELETE'
      });
      onLeave(tournament.id);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLeavingId(null);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR COMPETITIONS</div>
          <h1>My tournaments</h1>
          <p>Tournaments you have registered for.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          Could not leave the tournament: {error}
        </div>
      )}

      {tournaments.length === 0 ? (
        <section className="panel">
          <div className="empty-state">
            <div className="empty-mark">H</div>
            <strong>You have no tournament registrations</strong>
            <p>Browse open tournaments to join your first competition.</p>
          </div>
        </section>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
          {tournaments.map(tournament => (
            <div className="col" key={tournament.id}>
              <article className="panel h-100">
                <div className="d-flex justify-content-between align-items-start gap-3">
                  <div>
                    <div className="eyebrow">{tournament.game}</div>
                    <h2 className="h5 mt-2 mb-0">{tournament.title}</h2>
                  </div>

                  <span className="badge rounded-pill text-bg-info">
                    {tournament.status}
                  </span>
                </div>

                <hr />
                  {tournament.status === 'COMPLETED' && tournament.winnerUsername && (
                    <div className="alert alert-success py-2 mt-2 mb-3">
                      Winner: <strong>{tournament.winnerUsername}</strong>
                    </div>
                  )}


                <dl className="small mb-3">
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

                <div className="d-flex gap-2">
                  <button
                    className="btn btn-outline-dark flex-fill"
                    onClick={() => onViewDetails(tournament.id)}
                  >
                    View details
                  </button>
                  <button
                    className="btn btn-outline-danger flex-fill"
                    onClick={() => leaveTournament(tournament)}
                    disabled={leavingId === tournament.id}
                  >
                    {leavingId === tournament.id ? 'Leaving…' : 'Leave'}
                  </button>
                </div>
              </article>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default MyTournamentsPage;
