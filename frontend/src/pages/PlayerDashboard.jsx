import StatCard from '../components/StatCard.jsx';

function PlayerDashboard({ onBrowse, onMatches }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">PLAYER SPACE</div>
          <h1>Your competition</h1>
          <p>Find tournaments, follow your schedule, and report your match results.</p>
        </div>

        <button className="btn btn-hyperion" onClick={onBrowse}>
          Explore tournaments
        </button>
      </div>

      <section className="hero">
        <div className="hero-copy">
          <div className="hero-label">
            <span className="hero-dot" />
            PLAYER ARENA
          </div>

          <h2>Find your next<br /><span>competition.</span></h2>
          <p>Join an open tournament and make your way up the standings.</p>

          <button className="btn btn-light" onClick={onBrowse}>
            Browse tournaments →
          </button>
        </div>

        <div className="hero-emblem" aria-hidden="true">P</div>
      </section>

      <div className="section-heading">
        <div>
          <div className="eyebrow">YOUR PLAYER SNAPSHOT</div>
          <h2>At a glance</h2>
        </div>
      </div>

      <div className="row g-3">
        <StatCard
          icon="◈"
          title="Open tournaments"
          value="—"
          note="Available to join"
        />
        <StatCard
          icon="⚔"
          title="Your matches"
          value="—"
          note="Assigned to you"
        />
        <StatCard
          icon="◷"
          title="Results to submit"
          value="—"
          note="Matches awaiting your report"
        />
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">YOUR SCHEDULE</div>
            <h2>Match activity</h2>
          </div>

          <button className="text-button" onClick={onMatches}>
            View my matches →
          </button>
        </div>

        <div className="empty-state">
          <div className="empty-mark">P</div>
          <strong>Your next match will show here</strong>
          <p>Register for a tournament to start building your match schedule.</p>
        </div>
      </section>
    </>
  );
}

export default PlayerDashboard;

