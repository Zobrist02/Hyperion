import { useEffect, useState } from 'react';
import { api } from '../api.js';

function formatDate(value) {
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

function formatEnum(value) {
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, letter => letter.toUpperCase());
}

function getFormValues(form) {
  const values = new FormData(form);
  const startDate = String(values.get('startDate'));

  return {
    title: String(values.get('title')).trim(),
    game: String(values.get('game')).trim(),
    maxPlayers: Number(values.get('maxPlayers')),
    format: String(values.get('format')),
    startDate: startDate.length === 16 ? startDate + ':00' : startDate
  };
}

function OrganizerTournamentsPage({ onViewDetails }) {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState(null);
  const [saving, setSaving] = useState(false);
  const [startingId, setStartingId] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadTournaments() {
      try {
        const data = await api('/api/v1/tournament');

        if (active) {
          setTournaments(data);
          setLoadError('');
        }
      } catch (error) {
        if (active) {
          setLoadError(error.message);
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
    setLoadError('');
    setActionError('');
    setActionMessage('');
    setRefreshVersion(version => version + 1);
  }

  function openCreateForm() {
    setEditingTournament(null);
    setFormOpen(true);
    setActionError('');
    setActionMessage('');
  }

  function openEditForm(tournament) {
    setEditingTournament(tournament);
    setFormOpen(true);
    setActionError('');
    setActionMessage('');
  }

  async function saveTournament(event) {
    event.preventDefault();
    setSaving(true);
    setActionError('');
    setActionMessage('');

    const values = getFormValues(event.currentTarget);
    const requestPath = editingTournament
      ? '/api/v1/tournament/' + editingTournament.id
      : '/api/v1/tournament';
    const method = editingTournament ? 'PUT' : 'POST';

    try {
      await api(requestPath, {
        method,
        body: values
      });

      setFormOpen(false);
      setEditingTournament(null);
      setActionMessage(
        editingTournament
          ? 'Tournament details updated.'
          : 'Tournament created.'
      );
      setLoading(true);
      setRefreshVersion(version => version + 1);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function startTournament(tournament) {
    setStartingId(tournament.id);
    setActionError('');
    setActionMessage('');

    try {
      const updatedTournament = await api(
        '/api/v1/tournament/' + tournament.id + '/start',
        { method: 'POST' }
      );

      setTournaments(current =>
        current.map(item =>
          item.id === updatedTournament.id ? updatedTournament : item
        )
      );
      setActionMessage(tournament.title + ' has started.');
    } catch (error) {
      setActionError(error.message);
    } finally {
      setStartingId(null);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ORGANIZER WORKSPACE</div>
          <h1>My tournaments</h1>
          <p>Create tournaments, update their details, and start them when players are ready.</p>
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-dark"
            onClick={refreshTournaments}
            disabled={loading}
          >
            Refresh
          </button>
          <button
            className="btn btn-hyperion"
            onClick={openCreateForm}
          >
            + Create tournament
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="alert alert-success" role="status">
          {actionMessage}
        </div>
      )}

      {actionError && (
        <div className="alert alert-danger" role="alert">
          {actionError}
        </div>
      )}

      {formOpen && (
        <TournamentForm
          key={editingTournament ? editingTournament.id : 'new'}
          tournament={editingTournament}
          saving={saving}
          onSubmit={saveTournament}
          onCancel={() => {
            setFormOpen(false);
            setEditingTournament(null);
          }}
        />
      )}

      {loadError && (
        <div className="alert alert-danger" role="alert">
          Could not load your tournaments: {loadError}
        </div>
      )}

      {loading && (
        <section className="panel text-center py-4">
          Loading your tournaments…
        </section>
      )}

      {!loading && !loadError && tournaments.length === 0 && (
        <section className="panel">
          <div className="empty-state">
            <div className="empty-mark">O</div>
            <strong>You haven’t hosted a tournament yet</strong>
            <p>Create one to open registration for your players.</p>
          </div>
        </section>
      )}

      {!loading && !loadError && tournaments.length > 0 && (
        <div className="row row-cols-1 row-cols-xl-2 g-3">
          {tournaments.map(tournament => {
            const canEdit =
              tournament.status !== 'ONGOING' &&
              tournament.status !== 'COMPLETED';
            const canStart = tournament.status === 'OPEN';

            return (
              <div className="col" key={tournament.id}>
                <article className="panel h-100">
                  <div className="d-flex justify-content-between align-items-start gap-3">
                    <div>
                      <div className="eyebrow">Tournament #{tournament.id} · {tournament.game}</div>
                      <h2 className="h5 mt-2 mb-0">{tournament.title}</h2>
                    </div>
                    <span className="badge rounded-pill text-bg-info">
                      {formatEnum(tournament.status)}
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
                      <dd className="mb-0 text-end">{formatEnum(tournament.format)}</dd>
                    </div>
                    <div className="d-flex justify-content-between gap-3 mb-2">
                      <dt className="text-secondary fw-normal">Player capacity</dt>
                      <dd className="mb-0">{tournament.maxPlayers}</dd>
                    </div>
                    <div className="d-flex justify-content-between gap-3">
                      <dt className="text-secondary fw-normal">Starts</dt>
                      <dd className="mb-0 text-end">{formatDate(tournament.startDate)}</dd>
                    </div>
                  </dl>

                  <div className="d-flex flex-wrap gap-2">
                    <button
                      className="btn btn-outline-dark flex-fill"
                      onClick={() => onViewDetails(tournament.id)}
                    >
                      Players & standings
                    </button>
                    {canEdit && (
                      <button
                        className="btn btn-outline-dark flex-fill"
                        onClick={() => openEditForm(tournament)}
                      >
                        Edit details
                      </button>
                    )}
                    {canStart && (
                      <button
                        className="btn btn-hyperion flex-fill"
                        onClick={() => startTournament(tournament)}
                        disabled={startingId === tournament.id}
                      >
                        {startingId === tournament.id
                          ? 'Starting…'
                          : 'Start tournament'}
                      </button>
                    )}
                  </div>

                  {canStart && (
                    <p className="small text-secondary mt-2 mb-0">
                      Starting requires at least two registered players.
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

function TournamentForm({ tournament, saving, onSubmit, onCancel }) {
  const startDateValue = tournament?.startDate
    ? tournament.startDate.slice(0, 16)
    : '';

  return (
    <section className="panel mb-4">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">TOURNAMENT SETUP</div>
          <h2>{tournament ? 'Edit tournament' : 'Create tournament'}</h2>
        </div>
      </div>

      <form className="mt-3" onSubmit={onSubmit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label" htmlFor="tournament-title">Title</label>
            <input
              className="form-control"
              id="tournament-title"
              name="title"
              defaultValue={tournament?.title || ''}
              maxLength="100"
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="tournament-game">Game</label>
            <input
              className="form-control"
              id="tournament-game"
              name="game"
              defaultValue={tournament?.game || ''}
              maxLength="100"
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label" htmlFor="tournament-max-players">Maximum players</label>
            <input
              className="form-control"
              id="tournament-max-players"
              name="maxPlayers"
              type="number"
              min="1"
              step="1"
              defaultValue={tournament?.maxPlayers || ''}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label" htmlFor="tournament-format">Format</label>
            <select
              className="form-select"
              id="tournament-format"
              name="format"
              defaultValue={tournament?.format || 'ROUND_ROBIN'}
              required
            >
              <option value="ROUND_ROBIN">Round Robin</option>
              {tournament?.format === 'SINGLE_ELIMINATION' && (
                <option value="SINGLE_ELIMINATION">Single Elimination</option>
              )}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label" htmlFor="tournament-start-date">Start date and time</label>
            <input
              className="form-control"
              id="tournament-start-date"
              name="startDate"
              type="datetime-local"
              defaultValue={startDateValue}
              required
            />
          </div>
        </div>

        <div className="d-flex gap-2 mt-3">
          <button className="btn btn-hyperion" type="submit" disabled={saving}>
            {saving
              ? 'Saving…'
              : tournament
                ? 'Save changes'
                : 'Create tournament'}
          </button>
          <button
            className="btn btn-outline-secondary"
            type="button"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default OrganizerTournamentsPage;


