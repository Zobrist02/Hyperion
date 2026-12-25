import { useEffect, useState } from 'react';
import { api } from '../api.js';

const resultOptions = ['WIN', 'DRAW', 'LOSS'];

function formatEnum(value) {
  if (!value) return 'Not decided';
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, letter => letter.toUpperCase());
}

function MyMatchesPage() {
  const playerId = localStorage.getItem('hyperion.userId');
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [submittingId, setSubmittingId] = useState(null);
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadMatches() {
      try {
        const data = await api('/api/v1/matches');

        if (active) {
          setMatches(data);
          setError('');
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

    loadMatches();

    return () => {
      active = false;
    };
  }, [refreshVersion]);

  function refreshMatches() {
    setLoading(true);
    setActionMessage('');
    setRefreshVersion(version => version + 1);
  }

  async function submitResult(matchId, result) {
    setSubmittingId(matchId);
    setActionMessage('');

    try {
      const updatedMatch = await api(
        '/api/v1/matches/' + matchId + '/result',
        {
          method: 'PUT',
          body: { result }
        }
      );

      setMatches(currentMatches =>
        currentMatches.map(match =>
          match.id === updatedMatch.id ? updatedMatch : match
        )
      );
      setActionMessage('Your result was submitted.');
    } catch (requestError) {
      setActionMessage(requestError.message);
    } finally {
      setSubmittingId(null);
    }
  }

  function getPlayerSide(match) {
    if (String(match.player1Id) === playerId) return 'player1';
    if (String(match.player2Id) === playerId) return 'player2';
    return null;
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR SCHEDULE</div>
          <h1>My matches</h1>
          <p>Review your match schedule and report your result.</p>
        </div>

        <button
          className="btn btn-outline-dark"
          onClick={refreshMatches}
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
          Could not load your matches: {error}
        </div>
      )}

      {loading && (
        <section className="panel text-center py-4">
          Loading your matches…
        </section>
      )}

      {!loading && !error && matches.length === 0 && (
        <section className="panel">
          <div className="empty-state">
            <div className="empty-mark">H</div>
            <strong>No matches assigned yet</strong>
            <p>Your matches will appear here after a tournament begins.</p>
          </div>
        </section>
      )}

      {!loading && !error && matches.length > 0 && (
        <div className="row row-cols-1 row-cols-xl-2 g-3">
          {matches.map(match => {
            const side = getPlayerSide(match);
            const myResult = side === 'player1'
              ? match.player1Result
              : match.player2Result;
            const opponentUsername = side === 'player1'
              ? match.player2Username
              : match.player1Username;
            const opponentResult = side === 'player1'
              ? match.player2Result
              : match.player1Result;
            const canSubmit = side && !myResult && match.status !== 'COMPLETED';

            return (
              <div className="col" key={match.id}>
                <article className="panel h-100">
                  <div className="d-flex justify-content-between align-items-start gap-3">
                    <div>
                      <div className="eyebrow">
                        Tournament #{match.tournamentId} · Round {match.roundNumber}
                      </div>
                      <h2 className="h5 mt-2 mb-0">Match #{match.id}</h2>
                    </div>
                    <span className="badge rounded-pill text-bg-info">
                      {formatEnum(match.status)}
                    </span>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between gap-3">
                    <span>You</span>
                    <strong>{formatEnum(myResult)}</strong>
                  </div>
                  <div className="d-flex justify-content-between gap-3 mt-2">
                    <span>Opponent · {opponentUsername}</span>
                    <strong>{formatEnum(opponentResult)}</strong>
                  </div>

                  {match.finalResult && (
                    <div className="alert alert-success py-2 mt-3 mb-0">
                      Final result: {formatEnum(match.finalResult)}
                    </div>
                  )}

                  {match.status === 'CONFLICT' && (
                    <div className="alert alert-warning py-2 mt-3 mb-0">
                      The submitted results conflict. The organizer will resolve this match.
                    </div>
                  )}

                  {canSubmit && (
                    <div className="mt-3">
                      <div className="small text-secondary mb-2">
                        Submit your result (you can submit only once):
                      </div>
                      <div className="d-flex gap-2">
                        {resultOptions.map(result => (
                          <button
                            className="btn btn-hyperion flex-fill"
                            key={result}
                            onClick={() => submitResult(match.id, result)}
                            disabled={submittingId === match.id}
                          >
                            {submittingId === match.id
                              ? 'Submitting…'
                              : formatEnum(result)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {!canSubmit && myResult && match.status !== 'CONFLICT' && (
                    <p className="small text-secondary mt-3 mb-0">
                      Your result has been submitted.
                    </p>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export default MyMatchesPage;