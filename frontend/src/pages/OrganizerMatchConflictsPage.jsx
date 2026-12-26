import { useEffect, useState } from 'react';
import { api } from '../api.js';

const outcomes = ['PLAYER_1_WIN', 'PLAYER_2_WIN', 'DRAW'];
const label = value => value ? value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, letter => letter.toUpperCase()) : 'Not submitted';

function OrganizerMatchConflictsPage() {
  const [matches, setMatches] = useState([]);
  const [choices, setChoices] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [workingId, setWorkingId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await api('/api/v1/matches/organizer/conflicts');
        if (active) { setMatches(data); setError(''); }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [refreshKey]);

  async function resolve(matchId) {
    const finalResult = choices[matchId];
    if (!finalResult) return;
    setWorkingId(matchId);
    setMessage('');
    try {
      await api('/api/v1/matches/' + matchId + '/final-result', { method: 'PUT', body: { finalResult } });
      setMatches(current => current.filter(match => match.id !== matchId));
      setMessage('Match #' + matchId + ' resolved. The tournament standings were updated.');
    } catch (requestError) {
      setMessage(requestError.message);
    } finally {
      setWorkingId(null);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div><div className="eyebrow">ORGANIZER REVIEW</div><h1>Match conflicts</h1><p>Choose the official outcome where player reports disagree.</p></div>
        <button className="btn btn-outline-dark" disabled={loading} onClick={() => { setLoading(true); setRefreshKey(key => key + 1); }}>{loading ? 'Loading…' : 'Refresh'}</button>
      </div>
      {message && <div className="alert alert-info" role="status">{message}</div>}
      {error && <div className="alert alert-danger" role="alert">Could not load conflicts: {error}</div>}
      {loading && <section className="panel text-center py-4">Loading conflicts…</section>}
      {!loading && !error && matches.length === 0 && <section className="panel"><div className="empty-state"><div className="empty-mark">✓</div><strong>No matches need review</strong><p>Conflicting player reports will appear here.</p></div></section>}
      {!loading && !error && matches.length > 0 && <div className="row row-cols-1 row-cols-xl-2 g-3">{matches.map(match => <div className="col" key={match.id}>
        <article className="panel h-100">
          <div className="d-flex justify-content-between align-items-start gap-3"><div><div className="eyebrow">Tournament #{match.tournamentId} · Round {match.roundNumber}</div><h2 className="h5 mt-2">Match #{match.id}</h2></div><span className="badge rounded-pill text-bg-warning">Conflict</span></div>
          <hr />
          <div className="d-flex justify-content-between gap-3"><span>{match.player1Username || 'Player 1'}</span><strong>{label(match.player1Result)}</strong></div>
          <div className="d-flex justify-content-between gap-3 mt-2"><span>{match.player2Username || 'Player 2'}</span><strong>{label(match.player2Result)}</strong></div>
          <label className="form-label small mt-3" htmlFor={'final-result-' + match.id}>Official result</label>
          <div className="d-flex gap-2"><select className="form-select" id={'final-result-' + match.id} value={choices[match.id] || ''} onChange={event => setChoices(current => ({ ...current, [match.id]: event.target.value }))}>
            <option value="">Select result…</option>{outcomes.map(result => <option value={result} key={result}>{label(result)}</option>)}
          </select><button className="btn btn-hyperion flex-shrink-0" disabled={!choices[match.id] || workingId === match.id} onClick={() => resolve(match.id)}>{workingId === match.id ? 'Saving…' : 'Resolve'}</button></div>
        </article>
      </div>)}</div>}
    </>
  );
}
export default OrganizerMatchConflictsPage;
