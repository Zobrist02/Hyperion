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

function MyTournamentsPage({ tournaments }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR COMPETITIONS</div>
          <h1>My tournaments</h1>
          <p>Tournaments you have registered for.</p>
        </div>
      </div>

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
              </article>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default MyTournamentsPage;

