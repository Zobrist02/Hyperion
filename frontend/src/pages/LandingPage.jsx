function LandingPage({ onLogin, onSignup }) {
  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <a className="landing-brand" href="#top" aria-label="Hyperion home">
          <img className="hyperion-logo" src="/hyperion-logo.svg" alt="Hyperion" />
        </a>
        <div className="d-flex align-items-center gap-2">
          <button className="btn btn-outline-light btn-sm px-3" onClick={onLogin}>Log in</button>
          <button className="btn btn-hyperion btn-sm px-3" onClick={onSignup}>Create account</button>
        </div>
      </nav>

      <section className="landing-hero" id="top">
        <div className="landing-copy">
          <div className="hero-label"><span className="hero-dot" />THE HOME OF YOUR NEXT COMPETITION</div>
          <h1>Play your game.<br /><span>Own the moment.</span></h1>
          <p>Hyperion brings players and tournament organizers together to run esports competitions, track matches, and follow the standings.</p>
          <div className="d-flex flex-wrap gap-2 mt-4">
            <button className="btn btn-hyperion btn-lg" onClick={onSignup}>Join Hyperion</button>
            <button className="btn btn-outline-light btn-lg" onClick={onLogin}>Log in</button>
          </div>
        </div>
        <img className="landing-hero-art" src="/images/hyperion-arena-background.png" alt="" />
      </section>

      <section className="landing-intro">
        <div className="eyebrow">ONE ARENA, TWO WAYS TO PLAY</div>
        <h2>Compete or bring the competition to life.</h2>
        <p>Whether you’re here to enter a tournament or host one, Hyperion keeps the essentials in one place.</p>
      </section>

      <section className="landing-features">
        <article className="landing-feature">
          <span className="feature-symbol">⚔</span>
          <h3>For players</h3>
          <p>Find open tournaments, register, see your match schedule, and submit match results.</p>
        </article>
        <article className="landing-feature">
          <span className="feature-symbol">▦</span>
          <h3>For organizers</h3>
          <p>Create and manage tournaments, start play, review conflicting results, and see who registered.</p>
        </article>
        <article className="landing-feature">
          <span className="feature-symbol">🏆</span>
          <h3>Follow the standings</h3>
          <p>Check tournament points, wins, draws, losses, and the final winner as the competition concludes.</p>
        </article>
      </section>

      <footer className="landing-footer">
        <img className="hyperion-logo footer-logo" src="/hyperion-logo.svg" alt="Hyperion" />
        <span>Make every match count.</span>
        <button className="btn btn-link btn-sm" onClick={onLogin}>Already have an account? Log in</button>
      </footer>
    </main>
  );
}

export default LandingPage;





