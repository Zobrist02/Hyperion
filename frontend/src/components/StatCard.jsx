function StatCard({ icon, title, value, note }) {
  return (
    <div className="col-md-4">
      <article className="stat-card">
        <div className="stat-icon">{icon}</div>
        <div className="stat-value">{value}</div>
        <strong>{title}</strong>
        <small>{note}</small>
      </article>
    </div>
  );
}

export default StatCard;

