import { useCallback, useEffect, useMemo, useState } from 'react';
import './AdminPanel.css';

const ROLES = ['admin', 'manager', 'auditor', 'user'];

export default function AdminPanel({ user, onSignOut }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const call = useCallback(async (options = {}) => {
    let token = '';
    try {
      token = localStorage.getItem('auth_token') || '';
    } catch {
      /* ignore */
    }
    const response = await fetch('/api/admin_users.php', {
      ...options,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    });
    let data = {};
    try {
      data = await response.json();
    } catch {
      throw new Error('The server returned an unexpected response.');
    }
    if (!response.ok || data.success !== true) {
      throw new Error(data.message || 'Request failed.');
    }
    return data;
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await call();
      setUsers(data.users || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [call]);

  useEffect(() => {
    load();
  }, [load]);

  async function act(action, target, extra = {}) {
    setError('');
    setNotice('');
    try {
      const data = await call({
        method: 'POST',
        body: JSON.stringify({ action, id: target.id, ...extra }),
      });
      setNotice(data.message || 'Done.');
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    );
  }, [users, search]);

  const counts = useMemo(() => {
    const c = {};
    users.forEach((u) => { c[u.role] = (c[u.role] || 0) + 1; });
    return c;
  }, [users]);

  return (
    <main className="ap-page">
      <header className="ap-header">
        <div>
          <p className="ap-eyebrow">URBANX ADMIN</p>
          <h1>User management</h1>
          <p className="ap-sub">Signed in as {user.full_name} ({user.email})</p>
        </div>
        <button className="ap-btn" onClick={onSignOut}>Sign out</button>
      </header>

      <section className="ap-stats">
        <div><strong>{users.length}</strong><span>Total users</span></div>
        {ROLES.map((r) => (
          <div key={r}><strong>{counts[r] || 0}</strong><span>{r}</span></div>
        ))}
      </section>

      <div className="ap-toolbar">
        <input
          type="search"
          placeholder="Search name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="ap-btn" onClick={load}>Refresh</button>
      </div>

      {error && <p className="ap-msg ap-error">{error}</p>}
      {notice && <p className="ap-msg">{notice}</p>}

      <div className="ap-table-wrap">
        <table className="ap-table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>2FA</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5}>Loading...</td></tr>}
            {!loading && visible.length === 0 && <tr><td colSpan={5}>No users found.</td></tr>}
            {visible.map((u) => {
              const self = String(u.id) === String(user.id);
              return (
                <tr key={u.id}>
                  <td>{u.full_name}{self ? ' (you)' : ''}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      value={u.role}
                      disabled={self}
                      onChange={(e) => act('set_role', u, { role: e.target.value })}
                    >
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td>{Number(u.totp_enabled) === 1 ? 'Linked' : 'Not set up'}</td>
                  <td className="ap-actions">
                    <button
                      className="ap-btn"
                      onClick={() => {
                        if (window.confirm(`Reset the authenticator for ${u.email}?`)) act('reset_2fa', u);
                      }}
                    >
                      Reset 2FA
                    </button>
                    <button
                      className="ap-btn ap-danger"
                      disabled={self}
                      onClick={() => {
                        if (window.confirm(`Delete ${u.email}? This cannot be undone.`)) act('delete', u);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}