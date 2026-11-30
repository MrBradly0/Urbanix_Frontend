import './AuditorDashboard.css';

export default function AuditorDashboard({ initialUser, onSignOut }) {
  return (
    <main className="auditor-page">
      <header className="auditor-header">
        <div>
          <h1>APRO Auditor Dashboard</h1>
          <p>Security oversight and audit review</p>
        </div>

        <button onClick={onSignOut}>Sign Out</button>
      </header>

      <section className="auditor-welcome">
        <h2>Welcome, {initialUser?.full_name || 'Auditor'}</h2>
        <p>
          Review system activity and security records.
          This dashboard is designed for read-only oversight.
        </p>
      </section>

      <section className="auditor-grid">
        <article className="auditor-card">
          <h3>Audit Logs</h3>
          <p>Review recorded system actions and changes.</p>
          <span>Read-only access</span>
        </article>

        <article className="auditor-card">
          <h3>Deleted-User History</h3>
          <p>Review retained records of deleted user accounts.</p>
          <span>Read-only access</span>
        </article>

        <article className="auditor-card">
          <h3>Security Reports</h3>
          <p>Review available security and account activity reports.</p>
          <span>Read-only access</span>
        </article>
      </section>
    </main>
  );
}