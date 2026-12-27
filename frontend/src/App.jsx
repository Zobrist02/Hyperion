import { useEffect, useState } from 'react';
import { api } from './api.js';
import MyTournamentsPage from './pages/MyTournamentsPage.jsx';
import MyMatchesPage from './pages/MyMatchesPage.jsx';
import PlayerDashboard from './pages/PlayerDashboard.jsx';
import OrganizerDashboard from './pages/OrganizerDashboard.jsx';
import OrganizerTournamentsPage from './pages/OrganizerTournamentsPage.jsx';
import OrganizerMatchConflictsPage from './pages/OrganizerMatchConflictsPage.jsx';
import TournamentsPage from './pages/TournamentsPage.jsx';
import TournamentDetailsPage from './pages/TournamentDetailsPage.jsx';
import LandingPage from './pages/LandingPage.jsx';

const playerNavigation = [
  { id: 'overview', label: 'Overview', icon: '⌂' },
  { id: 'tournaments', label: 'Tournaments', icon: '◈' },
  { id: 'my-tournaments', label: 'My tournaments', icon: '▦' },
  { id: 'my-matches', label: 'My matches', icon: '⚔' }
];

const organizerNavigation = [
  { id: 'overview', label: 'Overview', icon: '⌂' },
  { id: 'my-tournaments', label: 'My tournaments', icon: '▦' },
  { id: 'match-conflicts', label: 'Match conflicts', icon: '!' },
  { id: 'tournaments', label: 'Browse tournaments', icon: '◈' }
];

function App() {
  const [page, setPage] = useState('overview');
  const [selectedTournamentId, setSelectedTournamentId] = useState(null);
  const [detailsReturnPage, setDetailsReturnPage] = useState('tournaments');
  const [token, setToken] = useState(
    () => localStorage.getItem('hyperion.jwt')
  );
  const [profileName, setProfileName] = useState(
    () => localStorage.getItem('hyperion.name')
  );
  const [role, setRole] = useState(
    () => localStorage.getItem('hyperion.role')
  );
  const [registeredTournaments, setRegisteredTournaments] = useState([]);
  const [registeredLoadError, setRegisteredLoadError] = useState('');
  const [loginError, setLoginError] = useState('');
  const [authMode, setAuthMode] = useState('landing');
  const [authSuccess, setAuthSuccess] = useState('');
  const [initialUsername, setInitialUsername] = useState('');

  const isOrganizer = role === 'ORGANIZER';
  const navigation = isOrganizer
    ? organizerNavigation
    : playerNavigation.filter(item =>
        item.id !== 'my-tournaments' || registeredTournaments.length > 0
      );
  const currentPage = page === 'tournament-details'
    ? { label: 'Tournament details' }
    : navigation.find(item => item.id === page) || navigation[0];

  useEffect(() => {
    function handleExpiredSession() {
      setToken(null);
      setProfileName(null);
      setRole(null);
      setRegisteredTournaments([]);
      setRegisteredLoadError('');
      setPage('overview');
      setAuthMode('login');
      setAuthSuccess('');
      setLoginError('Your session has expired. Please sign in again.');
    }

    window.addEventListener('hyperion:session-expired', handleExpiredSession);

    return () => {
      window.removeEventListener(
        'hyperion:session-expired',
        handleExpiredSession
      );
    };
  }, []);
  useEffect(() => {
    if (!token || role !== 'PLAYER') {
      return;
    }

    let active = true;

    async function loadRegisteredTournaments() {
      try {
        const data = await api('/api/v1/tournament/registered');

        if (active) {
          setRegisteredTournaments(data);
          setRegisteredLoadError('');
        }
      } catch (error) {
        if (active) {
          setRegisteredLoadError(error.message);
        }
      }
    }

    loadRegisteredTournaments();

    return () => {
      active = false;
    };
  }, [token, role]);

  async function refreshRegisteredTournaments() {
    try {
      const data = await api('/api/v1/tournament/registered');
      setRegisteredTournaments(data);
      setRegisteredLoadError('');
    } catch (error) {
      setRegisteredLoadError(error.message);
    }
  }

  function openTournamentDetails(tournamentId, returnPage) {
    setSelectedTournamentId(tournamentId);
    setDetailsReturnPage(returnPage);
    setPage('tournament-details');
  }

  function handleTournamentLeft(tournamentId) {
    const remaining = registeredTournaments.filter(
      tournament => tournament.id !== tournamentId
    );
    setRegisteredTournaments(remaining);

    if (remaining.length === 0) {
      setPage('tournaments');
    }
  }
  async function handleLogin(username, password) {
    setLoginError('');

    try {
      const result = await api('/auth/login', {
        method: 'POST',
        auth: false,
        body: { username, password }
      });

      const displayName = result.name || result.username;

      localStorage.setItem('hyperion.jwt', result.jwt);
      localStorage.setItem('hyperion.userId', String(result.userId));
      localStorage.setItem('hyperion.name', displayName);
      localStorage.setItem('hyperion.role', result.role);

      setToken(result.jwt);
      setProfileName(displayName);
      setRole(result.role);
      setAuthSuccess('');
      setRegisteredTournaments([]);
      setRegisteredLoadError('');
      setPage('overview');
    } catch (error) {
      setLoginError(error.message);
    }
  }

  async function handleSignup(signupDetails) {
    setLoginError('');
    setAuthSuccess('');

    try {
      const result = await api('/auth/signup', {
        method: 'POST',
        auth: false,
        body: signupDetails
      });

      setInitialUsername(result.username);
      setAuthMode('login');
      setAuthSuccess(
        'Account created for ' + result.username + '. Sign in to continue.'
      );
    } catch (error) {
      setLoginError(error.message);
    }
  }

  function switchAuthMode(mode) {
    setAuthMode(mode);
    setLoginError('');
    setAuthSuccess('');
  }
  async function handleLogout() {
    try {
      await api('/auth/logout', { method: 'POST', auth: false });
    } catch (error) {
      console.warn('Could not revoke the refresh session during logout.', error);
    } finally {
      localStorage.removeItem('hyperion.jwt');
      localStorage.removeItem('hyperion.userId');
      localStorage.removeItem('hyperion.name');
      localStorage.removeItem('hyperion.role');

      setToken(null);
      setProfileName(null);
      setRole(null);
      setAuthSuccess('');
      setAuthMode('landing');
      setRegisteredTournaments([]);
      setRegisteredLoadError('');
      setPage('overview');
    }
  }

  if (!token && authMode === 'landing') {
    return (
      <LandingPage
        onLogin={() => switchAuthMode('login')}
        onSignup={() => switchAuthMode('signup')}
      />
    );
  }

  if (!token) {
    return (
      <AuthScreen
        mode={authMode}
        onModeChange={switchAuthMode}
        onLogin={handleLogin}
        onSignup={handleSignup}
        error={loginError}
        success={authSuccess}
        initialUsername={initialUsername}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img className="hyperion-logo" src="/hyperion-logo.svg" alt="Hyperion" />
        </div>

        <div className="workspace">
          <div className="eyebrow">YOUR ARENA</div>
          <strong>{isOrganizer ? 'Organizer desk' : 'Player hub'}</strong>
          <small>{isOrganizer ? 'Run your competitions' : 'Follow your competitions'}</small>
        </div>

        <div className="eyebrow nav-heading">WORKSPACE</div>

        <nav className="side-nav">
          {navigation.map(item => (
            <button
              key={item.id}
              className={'side-link ' + (page === item.id ? 'active' : '')}
              onClick={() => setPage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="connection">
          <span className="online-dot" />
          Signed in to Hyperion
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            Arena <span>/</span> {currentPage.label}
          </div>

          <div className="account">
            <div className="avatar">
              {(profileName || 'H').charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{profileName || 'Hyperion account'}</strong>
              <small>{isOrganizer ? 'Organizer' : 'Player'}</small>
            </div>

            <button
              className="btn btn-sm btn-outline-secondary ms-3"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </header>

        <section className="content">
          {registeredLoadError && (
            <div className="alert alert-danger" role="alert">
              Could not load your registered tournaments: {registeredLoadError}
            </div>
          )}

          {page === 'overview' && isOrganizer && (
            <OrganizerDashboard
              onOpenTournaments={() => setPage('my-tournaments')}
              onBrowse={() => setPage('tournaments')}
              onReviewMatches={() => setPage('match-conflicts')}
            />
          )}

          {page === 'overview' && !isOrganizer && (
            <PlayerDashboard
              onBrowse={() => setPage('tournaments')}
              onMatches={() => setPage('my-matches')}
              registeredTournamentIds={registeredTournaments.map(tournament => tournament.id)}
            />
          )}

          {page === 'tournaments' && (
            <TournamentsPage
              canRegister={!isOrganizer}
              registeredTournamentIds={registeredTournaments.map(
                tournament => tournament.id
              )}
              onRegistered={refreshRegisteredTournaments}
              onViewDetails={id => openTournamentDetails(id, 'tournaments')}
            />
          )}

          {page === 'my-tournaments' && isOrganizer && (
            <OrganizerTournamentsPage onViewDetails={id => openTournamentDetails(id, 'my-tournaments')} />
          )}

          {page === 'match-conflicts' && isOrganizer && (
            <OrganizerMatchConflictsPage />
          )}

          {page === 'my-tournaments' && !isOrganizer && (
            <MyTournamentsPage
              tournaments={registeredTournaments}
              onViewDetails={id => openTournamentDetails(id, 'my-tournaments')}
              onLeave={handleTournamentLeft}
            />
          )}

          {page === 'tournament-details' && selectedTournamentId && (
            <TournamentDetailsPage
              tournamentId={selectedTournamentId}
              canRegister={!isOrganizer}
              isOrganizer={isOrganizer}
              isRegistered={registeredTournaments.some(
                tournament => tournament.id === selectedTournamentId
              )}
              onBack={() => setPage(detailsReturnPage)}
            />
          )}

          {page === 'my-matches' && !isOrganizer && (
            <MyMatchesPage />
          )}
        </section>
      </main>
    </div>
  );
}

function AuthScreen({
  mode,
  onModeChange,
  onLogin,
  onSignup,
  error,
  success,
  initialUsername
}) {
  const isSignup = mode === 'signup';

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get('username')).trim();
    const password = String(form.get('password'));

    if (!isSignup) {
      onLogin(username, password);
      return;
    }

    onSignup({
      name: String(form.get('name')).trim(),
      username,
      email: String(form.get('email')).trim(),
      phone: String(form.get('phone')).trim(),
      password,
      role: String(form.get('role'))
    });
  }

  return (
    <main className="auth-screen min-vh-100 d-flex align-items-center justify-content-center p-3">
      <section
        className="card auth-card border-0 shadow-sm p-4"
        style={{ width: '100%', maxWidth: '460px' }}
      >
        <img className="hyperion-logo auth-logo mb-3" src="/hyperion-logo.svg" alt="Hyperion" />
        <div className="eyebrow">WELCOME TO THE ARENA</div>
        <h1 className="h3 mt-2">
          {isSignup ? 'Create your account' : 'Sign in to Hyperion'}
        </h1>
        <p className="text-secondary small">
          {isSignup
            ? 'Join as a player or create an organizer account.'
            : 'Use your existing Hyperion account.'}
        </p>

        {success && (
          <div className="alert alert-success py-2" role="status">
            {success}
          </div>
        )}

        {error && (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        )}

        <form key={mode} onSubmit={submit}>
          {isSignup && (
            <>
              <label className="form-label mt-2" htmlFor="signup-name">
                Full name
              </label>
              <input
                className="form-control"
                id="signup-name"
                name="name"
                autoComplete="name"
                required
              />
            </>
          )}

          <label className="form-label mt-3" htmlFor="auth-username">
            Username
          </label>
          <input
            className="form-control"
            id="auth-username"
            name="username"
            autoComplete="username"
            defaultValue={isSignup ? '' : initialUsername}
            required
          />

          {isSignup && (
            <>
              <label className="form-label mt-3" htmlFor="signup-email">
                Email
              </label>
              <input
                className="form-control"
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />

              <label className="form-label mt-3" htmlFor="signup-phone">
                Phone
              </label>
              <input
                className="form-control"
                id="signup-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
              />

              <label className="form-label mt-3" htmlFor="signup-role">
                I want to join as
              </label>
              <select
                className="form-select"
                id="signup-role"
                name="role"
                defaultValue="PLAYER"
                required
              >
                <option value="PLAYER">Player</option>
                <option value="ORGANIZER">Organizer</option>
              </select>
            </>
          )}

          <label className="form-label mt-3" htmlFor="auth-password">
            Password
          </label>
          <input
            className="form-control"
            id="auth-password"
            name="password"
            type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            required
          />

          <button className="btn btn-hyperion w-100 mt-4" type="submit">
            {isSignup ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="small text-center text-secondary mt-3 mb-0">
          {isSignup ? 'Already have an account?' : 'New to Hyperion?'}{' '}
          <button
            className="btn btn-link btn-sm p-0 align-baseline"
            type="button"
            onClick={() => onModeChange(isSignup ? 'login' : 'signup')}
          >
            {isSignup ? 'Sign in' : 'Create an account'}
          </button>
        </p>
        <div className="text-center mt-3">
          <button
            className="btn btn-link btn-sm p-0"
            type="button"
            onClick={() => onModeChange('landing')}
          >
            ← Back to homepage
          </button>
        </div>
      </section>
    </main>
  );
}
export default App;











