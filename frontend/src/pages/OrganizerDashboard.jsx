import StatCard from '../components/StatCard.jsx';

function OrganizerDashboard({ onOpenTournaments, onBrowse }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ORGANIZER SPACE</div>
          <h1>Run your competitions</h1>
          <p>Create tournaments, manage their progress, and keep an eye on match results.</p>
        </div>

        <button className="btn btn-hyperion" onClick={onOpenTournaments}>
          + Manage tournaments
        </button>
      </div>

      <section className="hero">
        <div className="hero-copy">
          <div className="hero-label">
            <span className="hero-dot" />
            ORGANIZER ARENA
          </div>

          <h2>Bring your<br /><span>community together.</span></h2>
          <p>Set up the competition and give your players a place to prove themselves.</p>

          <button className="btn btn-light" onClick={onOpenTournaments}>
            Open organizer workspace →
          </button>
        </div>

        <div className="hero-emblem" aria-hidden="true">O</div>
      </section>

      <div className="section-heading">
        <div>
          <div className="eyebrow">YOUR EVENTS</div>
          <h2>Organizer snapshot</h2>
        </div>
      </div>

      <div className="row g-3">
        <StatCard
          icon="▦"
          title="Hosted tournaments"
          value="—"
          note="Created by you"
        />
        <StatCard
          icon="◷"
          title="Upcoming starts"
          value="—"
          note="Scheduled competitions"
        />
        <StatCard
          icon="!"
          title="Match conflicts"
          value="—"
          note="Results needing review"
        />
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">ORGANIZER TOOLS</div>
            <h2>Manage your arena</h2>
          </div>

          <button className="text-button" onClick={onBrowse}>
            Browse tournaments →
          </button>
        </div>

        <div className="empty-state">
          <div className="empty-mark">O</div>
          <strong>Your organizer workspace is ready</strong>
          <p>Create and manage your tournaments from the organizer section.</p>
        </div>
      </section>
    </>
  );
}

export default OrganizerDashboard;

