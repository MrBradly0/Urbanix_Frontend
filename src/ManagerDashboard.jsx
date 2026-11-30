import './ManagerDashboard.css';

export default function ManagerDashboard({ initialUser, onSignOut }) {
  return (
    <main className="manager-page">
      <header className="manager-header">
        <div>
          <h1>APRO Manager Dashboard</h1>
          <p>Operations and product management</p>
        </div>

        <button onClick={onSignOut}>Sign Out</button>
      </header>

      <section className="manager-welcome">
        <h2>Welcome, {initialUser?.full_name || 'Manager'}</h2>
        <p>
          You are signed in with the Manager role.
          Use this dashboard to monitor day-to-day operations.
        </p>
      </section>

      <section className="manager-grid">
        <article className="manager-card">
          <h3>Products</h3>
          <p>Monitor products and inventory.</p>
          <span>Product access depends on your permissions.</span>
        </article>

        <article className="manager-card">
          <h3>Operations</h3>
          <p>Review operational activity.</p>
          <span>Operational tools can be added here.</span>
        </article>

        <article className="manager-card">
          <h3>Activity</h3>
          <p>Keep track of important changes.</p>
          <span>Only authorized records should be accessible.</span>
        </article>
      </section>
    </main>
  );
}