import './AdminPanel.css';

export default function UserHome({ user, onSignOut }) {
  return (
    <main className="ap-page">
      <header className="ap-header">
        <div>
          <p className="ap-eyebrow">URBANX</p>
          <h1>My account</h1>
          <p className="ap-sub">Signed in as {user.full_name} ({user.email})</p>
        </div>
        <button className="ap-btn" onClick={onSignOut}>Sign out</button>
      </header>
      <section className="ap-stats">
        <div><strong>{user.full_name}</strong><span>Name</span></div>
        <div><strong>{user.email}</strong><span>Email</span></div>
        <div><strong>{user.role}</strong><span>Role</span></div>
      </section>
      <p className="ap-msg">Welcome to URBANX. The storefront will appear here.</p>
    </main>
  );
}