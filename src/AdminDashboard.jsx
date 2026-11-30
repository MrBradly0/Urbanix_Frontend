
import { useCallback, useEffect, useMemo, useState } from 'react';
import './AdminDashboard.css';
import ProductsManager from './ProductsManager';

const API = {
  login: '/api/login.php',
  otp: '/api/send-otp.php',
  verify: '/api/otp-verify.php',
  users: '/api/admin-users.php',
  create: '/api/admin-create-user.php',
  edit: '/api/admin-edit-user.php',
  remove: '/api/admin-delete-user.php',
  audit: '/api/audit-logs.php',
  deleted: '/api/deleted-users.php',
  backup: '/api/config-backup.php',
  products: '/api/admin-products.php',
  restore: '/api/config-restore.php',
  settings: '/api/settings.php',
  report: '/api/security-report.php',
};

const ROLES = ['admin', 'manager', 'auditor', 'user'];

const SETTINGS = [
  ['require_2fa', 'Require two-factor authentication', 'toggle'],
  ['password_min_length', 'Minimum password length', 'number'],
  ['max_login_attempts', 'Maximum login attempts', 'number'],
  ['otp_expiry_minutes', 'OTP expiry (minutes)', 'number'],
  ['session_duration_minutes', 'Session duration (minutes)', 'number'],
  ['maintenance_mode', 'Maintenance mode', 'toggle'],
];

export default function AdminDashboard({
  initialUser,
  onSignOut,
  onOpenStorefront,
}) {
  const [token, setToken] = useState('session');
  const [user, setUser] = useState(initialUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preauth, setPreauth] = useState('');
  const [otp, setOtp] = useState('');
  const [stage, setStage] = useState(
    initialUser?.role === 'admin' ? 'dashboard' : 'login'
  );
  const [tab, setTab] = useState('Overview');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const [audit, setAudit] = useState([]);
  const [deleted, setDeleted] = useState([]);
  const [settings, setSettings] = useState({});
  const [report, setReport] = useState(null);
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [editingUser, setEditingUser] = useState(null);
  const [restoreId, setRestoreId] = useState('');
  const [search, setSearch] = useState('');

  const request = useCallback(async (url, options = {}) => {
    const headers = {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.message || `Request failed (${response.status})`);
    }

    return data;
  }, []);

  const loadTab = useCallback(async (target = tab) => {
    if (!token) return;

    setBusy(true);
    setError('');

    try {
      if (target === 'Overview' || target === 'Users') {
        const d = await request(API.users);
        setUsers(d.users || []);
      }

      if (target === 'Audit logs') {
        const d = await request(API.audit);
        setAudit(d.audit_logs || []);
      }

      if (target === 'Deleted users') {
        const d = await request(API.deleted);
        setDeleted(d.deleted_users || []);
      }

      if (target === 'Settings') {
        const d = await request(API.settings);
        const mapped = {};

        (d.settings || []).forEach((s) => {
          mapped[s.setting_key] = s.setting_value;
        });

        const defaults = {
          require_2fa: '1',
          password_min_length: '12',
          max_login_attempts: '5',
          otp_expiry_minutes: '5',
          session_duration_minutes: '60',
          maintenance_mode: '0',
        };

        setSettings((old) => ({
          ...defaults,
          ...old,
          ...mapped,
        }));
      }

      if (target === 'Security report') {
        const d = await request(API.report);
        setReport(d);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, [request, tab, token]);

  useEffect(() => {
    if (token) loadTab(tab);
  }, [token, tab, loadTab]);

  const startLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    try {
      const d = await request(API.login, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (!d.requires_2fa || !d.preauth_token) {
        throw new Error('Login did not start the expected 2FA flow.');
      }

      setPreauth(d.preauth_token);
      setUser(d.user);
      setStage('otp');

      const generated = await fetch(API.otp, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          preauth_token: d.preauth_token,
        }),
      });

      const g = await generated.json();

      if (!generated.ok || !g.success) {
        throw new Error(g.message || 'Could not generate OTP.');
      }

      setNotice(g.message || 'Verification code sent to your email.');
    } catch (e2) {
      setError(e2.message);
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    try {
      const response = await fetch(API.verify, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          otp,
          preauth_token: preauth,
          client: 'mobile',
        }),
      });

      const d = await response.json();

      if (!response.ok || !d.success) {
        throw new Error(d.message || 'OTP verification failed.');
      }

      if (!d.token) {
        throw new Error('OTP passed but the API did not return a bearer token.');
      }

      if ((d.user?.role || user?.role) !== 'admin') {
        throw new Error('This account is not an administrator.');
      }

      setToken(d.token);
      setUser(d.user || user);
      setPassword('');
      setPreauth('');
      setStage('dashboard');
      setTab('Overview');
      setNotice('Signed in securely.');
    } catch (e2) {
      setError(e2.message);
    } finally {
      setBusy(false);
    }
  };

  const signOut = () => {
    onSignOut();
  };

  const doAction = async (fn, successMessage) => {
    setBusy(true);
    setError('');
    setNotice('');

    try {
      await fn();
      await loadTab(tab);
      setNotice(successMessage);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const filteredUsers = useMemo(
    () => users.filter((u) =>
      `${u.username} ${u.email} ${u.role}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ),
    [users, search]
  );

  if (stage !== 'dashboard') {
    return (
      <div className="apro-admin-login">
        <div className="apro-login-brand">
          <span className="apro-mark">A</span>
          <div>
            <b>APRO</b>
            <small>SECURITY CONSOLE</small>
          </div>
        </div>

        <section className="apro-login-card">
          <a className="apro-back" href="#home">
            ← Back to URBANX store
          </a>

          <div className="apro-eyebrow">RESTRICTED ACCESS</div>

          <h1>{stage === 'login' ? 'Admin sign in' : 'Verify it’s you'}</h1>

          <p className="apro-muted">
            {stage === 'login'
              ? 'Sign in with an administrator account to manage the system.'
              : `Enter the six-digit code for ${email}.`}
          </p>

          {error && <div className="apro-alert error">{error}</div>}
          {notice && <div className="apro-alert info">{notice}</div>}

          {stage === 'login' ? (
            <form onSubmit={startLogin} className="apro-form">
              <label>
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </label>

              <button className="apro-primary" disabled={busy}>
                {busy ? 'Please wait…' : 'Continue to verification'}
              </button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="apro-form">
              <label>
                6-digit verification code
                <input
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  minLength={6}
                  maxLength={6}
                  required
                />
              </label>


              <button
                className="apro-primary"
                disabled={busy || otp.length !== 6}
              >
                {busy ? 'Verifying…' : 'Verify and open dashboard'}
              </button>

              <button
                type="button"
                className="apro-text-button"
                onClick={() => {
                  setStage('login');
                  setOtp('');
                  setPreauth('');
                  setNotice('');
                  setError('');
                }}
              >
                Back to sign in
              </button>
            </form>
          )}

          <div className="apro-login-foot">
            Two-factor authentication · Role-protected access
          </div>
        </section>
      </div>
    );
  }

 const nav = ['Overview', 'Users', 'Products', 'Audit logs', 'Deleted users', 'Settings', 'Backups', 'Security report'];

  const activeUsers = users.filter(
    (u) => Number(u.is_active) === 1 || u.is_active === true
  ).length;

  return (
    <div className="apro-admin-shell">
      <aside className="apro-sidebar">
        <div className="apro-login-brand">
          <span className="apro-mark">A</span>
          <div>
            <b>APRO</b>
            <small>ADMIN CONSOLE</small>
          </div>
        </div>

        <div className="apro-side-label">WORKSPACE</div>

        {nav.map((n) => (
          <button
            key={n}
            className={`apro-nav-item ${tab === n ? 'selected' : ''}`}
            onClick={() => setTab(n)}
          >
            <span>
              {({
                Overview: '◫',
                Users: '♙',
                'Audit logs': '≋',
                'Deleted users': '⌫',
                Settings: '⚙',
                Backups: '◴',
                'Security report': '▤',
              })[n]}
            </span>
            {n}
          </button>
        ))}

        <div className="apro-sidebar-bottom">
          <div className="apro-user-chip">
            <div className="apro-avatar">
              {(user?.username || 'A').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <b>{user?.username || 'Administrator'}</b>
              <small>Administrator</small>
            </div>
          </div>

          <button className="apro-nav-item" onClick={signOut}>
            <span>↪</span>
            Sign out
          </button>
        </div>
      </aside>

      <main className="apro-admin-main">
        <header className="apro-admin-top">
          <div>
            <div className="apro-eyebrow">APRO / CONTROL CENTER</div>
            <h1>{tab}</h1>
          </div>

          <div className="apro-top-right">
            <span className="apro-status-dot" />
            API-connected
            <button
              className="apro-secondary compact"
              onClick={() => loadTab(tab)}
              disabled={busy}
            >
              ↻ Refresh
            </button>
            <button
              type="button"
              className="apro-store-link"
              onClick={onOpenStorefront}
            >
              Storefront ↗
            </button>
          </div>
        </header>

        {error && <div className="apro-alert error">{error}</div>}
        {notice && <div className="apro-alert info">{notice}</div>}
        {busy && <div className="apro-loading-line" />}

        {tab === 'Overview' && (
          <>
            <div className="apro-welcome">
              <div>
                <div className="apro-eyebrow">SYSTEM OVERVIEW</div>
                <h2>Good to see you, {user?.username || 'Admin'}.</h2>
                <p>Manage accounts, security settings and administrative activity.</p>
              </div>
              <div className="apro-welcome-mark">A</div>
            </div>

            <div className="apro-stats-grid">
              <div className="apro-stat">
                <span>Total users</span>
                <strong>{users.length}</strong>
                <small>Registered accounts</small>
              </div>
              <div className="apro-stat">
                <span>Active users</span>
                <strong>{activeUsers}</strong>
                <small>Enabled access</small>
              </div>
              <div className="apro-stat">
                <span>Inactive accounts</span>
                <strong>{users.length - activeUsers}</strong>
                <small>Disabled access</small>
              </div>
              <div className="apro-stat">
                <span>Access control</span>
                <strong>2FA</strong>
                <small>OTP verification enabled</small>
              </div>
            </div>

            <div className="apro-panel">
              <div className="apro-panel-head">
                <div>
                  <h3>Recent user accounts</h3>
                  <p>Accounts returned by the live APRO API</p>
                </div>
                <button
                  className="apro-secondary compact"
                  onClick={() => setTab('Users')}
                >
                  Manage users →
                </button>
              </div>
              <UserTable users={users.slice(0, 6)} />
            </div>
          </>
        )}

        {tab === 'Users' && (
          <div className="apro-panel">
            <div className="apro-panel-head">
              <div>
                <h3>User management</h3>
                <p>Create accounts and manage roles or access status.</p>
              </div>
              <span className="apro-count">{users.length} accounts</span>
            </div>

            <form
              className="apro-create-user"
              onSubmit={(e) => {
                e.preventDefault();
                doAction(async () => {
                  await request(API.create, {
                    method: 'POST',
                    body: JSON.stringify(newUser),
                  });
                  setNewUser({
                    username: '',
                    email: '',
                    password: '',
                    role: 'user',
                  });
                }, 'User created successfully.');
              }}
            >
              <label>
                Username
                <input
                  placeholder="Choose a username"
                  title="Use 3–50 letters, numbers, dots, underscores, or hyphens."
                  value={newUser.username}
                  onChange={(e) =>
                    setNewUser({ ...newUser, username: e.target.value })
                  }
                  required
                  minLength={3}
                  maxLength={50}
                  pattern="[a-zA-Z0-9_.-]{3,50}"
                />
              </label>
              <label>
                Email address
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  required
                  maxLength={150}
                />
              </label>
              <label>
                Temporary password
                <input
                  type="password"
                  placeholder="At least 12 characters"
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                  required
                  minLength={12}
                  maxLength={1024}
                  autoComplete="new-password"
                />
              </label>
              <label>
                Account role
                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({ ...newUser, role: e.target.value })
                  }
                >
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
              <button className="apro-primary" disabled={busy}>
                ＋ Add user
              </button>
            </form>

            {editingUser && (
              <form
                className="apro-edit-user"
                onSubmit={(event) => {
                  event.preventDefault();
                  doAction(async () => {
                    await request(API.edit, {
                      method: 'PATCH',
                      body: JSON.stringify({
                        ...editingUser,
                        is_active: editingUser.is_active ? 1 : 0,
                      }),
                    });
                    setEditingUser(null);
                  }, 'User updated.');
                }}
              >
                <div className="apro-panel-head">
                  <div>
                    <h3>Edit {editingUser.username}</h3>
                    <p>Update account details, role, and access status.</p>
                  </div>
                </div>
                <div className="apro-edit-user-fields">
                  <label>
                    Username
                    <input
                      value={editingUser.username}
                      onChange={(event) =>
                        setEditingUser({
                          ...editingUser,
                          username: event.target.value,
                        })
                      }
                      minLength={3}
                      maxLength={50}
                      pattern="[a-zA-Z0-9_.-]{3,50}"
                      required
                    />
                  </label>
                  <label>
                    Email
                    <input
                      type="email"
                      value={editingUser.email}
                      onChange={(event) =>
                        setEditingUser({
                          ...editingUser,
                          email: event.target.value,
                        })
                      }
                      maxLength={150}
                      required
                    />
                  </label>
                  <label>
                    Role
                    <select
                      value={editingUser.role}
                      onChange={(event) =>
                        setEditingUser({
                          ...editingUser,
                          role: event.target.value,
                        })
                      }
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </label>
                  <label className="apro-edit-user-status">
                    <input
                      type="checkbox"
                      checked={editingUser.is_active}
                      onChange={(event) =>
                        setEditingUser({
                          ...editingUser,
                          is_active: event.target.checked,
                        })
                      }
                    />
                    Account is active
                  </label>
                </div>
                <div className="apro-edit-user-actions">
                  <button className="apro-primary" disabled={busy}>
                    {busy ? 'Saving…' : 'Save changes'}
                  </button>
                  <button
                    className="apro-secondary"
                    type="button"
                    onClick={() => setEditingUser(null)}
                    disabled={busy}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="apro-table-tools">
              <input
                placeholder="Search users…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <UserTable
              users={filteredUsers}
              onEdit={(u) => setEditingUser({
                id: Number(u.id),
                username: u.username,
                email: u.email,
                role: u.role,
                is_active: Number(u.is_active) === 1,
              })}
              onDelete={(u) => {
                if (
                  confirm(
                    `Permanently delete ${u.username}? This records a deleted-user audit entry.`
                  )
                ) {
                  doAction(async () => {
                    await request(API.remove, {
                      method: 'DELETE',
                      body: JSON.stringify({
                        id: Number(u.id),
                        reason: 'Deleted from APRO admin dashboard',
                      }),
                    });
                  }, 'User deleted and audit entry recorded.');
                }
              }}
            />
          </div>
        )}

        {tab === 'Products' && (
  <ProductsManager
    token={token}
    onNotice={setNotice}
    onError={setError}
  />
)}

        {tab === 'Audit logs' && (
          <div className="apro-panel">
            <div className="apro-panel-head">
              <div>
                <h3>Audit trail</h3>
                <p>Administrative actions recorded by the backend.</p>
              </div>
              <span className="apro-count">{audit.length} records</span>
            </div>

            <div className="apro-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Target user</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.map((a) => (
                    <tr key={a.id}>
                      <td>{a.created_at}</td>
                      <td>{a.actor_username || 'System'}</td>
                      <td><span className="apro-pill">{a.action}</span></td>
                      <td>{a.target_user_id ?? '—'}</td>
                      <td className="apro-detail-cell">{a.details || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!audit.length && <Empty />}
            </div>
          </div>
        )}

        {tab === 'Deleted users' && (
          <div className="apro-panel">
            <div className="apro-panel-head">
              <div>
                <h3>Deleted-user history</h3>
                <p>Audit records are retained after account deletion.</p>
              </div>
              <span className="apro-count">{deleted.length} records</span>
            </div>

            <div className="apro-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Previous role</th>
                    <th>Deleted by</th>
                    <th>Reason</th>
                    <th>Deleted at</th>
                  </tr>
                </thead>
                <tbody>
                  {deleted.map((d) => (
                    <tr key={d.id}>
                      <td>{d.username}</td>
                      <td>{d.email}</td>
                      <td>{d.role_name}</td>
                      <td>{d.deleted_by ?? '—'}</td>
                      <td>{d.deletion_reason || '—'}</td>
                      <td>{d.deleted_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!deleted.length && <Empty />}
            </div>
          </div>
        )}

        {tab === 'Settings' && (
          <div className="apro-panel">
            <div className="apro-panel-head">
              <div>
                <h3>Security configuration</h3>
                <p>Changes are validated and recorded in the audit log.</p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                doAction(async () => {
                  const payload = {};
                  SETTINGS.forEach(([k, , type]) => {
                    payload[k] = String(
                      settings[k] ?? (type === 'toggle' ? '0' : '12')
                    );
                  });

                  await request(API.settings, {
                    method: 'PATCH',
                    body: JSON.stringify({ settings: payload }),
                  });
                }, 'Settings saved.');
              }}
            >
              <div className="apro-settings-grid">
                {SETTINGS.map(([key, label, type]) => (
                  <label className="apro-setting-row" key={key}>
                    <span>
                      {label}
                      <small>{key}</small>
                    </span>

                    {type === 'toggle' ? (
                      <select
                        value={String(settings[key] ?? '0')}
                        onChange={(e) =>
                          setSettings({ ...settings, [key]: e.target.value })
                        }
                      >
                        <option value="1">Enabled</option>
                        <option value="0">Disabled</option>
                      </select>
                    ) : (
                      <input
                        type="number"
                        value={settings[key] ?? ''}
                        onChange={(e) =>
                          setSettings({ ...settings, [key]: e.target.value })
                        }
                        required
                      />
                    )}
                  </label>
                ))}
              </div>

              <button className="apro-primary" disabled={busy}>
                Save configuration
              </button>
            </form>
          </div>
        )}

        {tab === 'Backups' && (
          <div className="apro-panel">
            <div className="apro-panel-head">
              <div>
                <h3>Configuration backup and restore</h3>
                <p>
                  Back up system settings and restore a selected configuration
                  snapshot. User accounts are not changed by configuration restore.
                </p>
              </div>
            </div>

            <div className="apro-backup-card">
              <div className="apro-backup-symbol">◴</div>
              <div>
                <h4>Create a configuration backup</h4>
                <p>
                  Creates a protected JSON snapshot and stores its backup record
                  in the database.
                </p>
              </div>
              <button
                className="apro-primary"
                disabled={busy}
                onClick={() =>
                  doAction(async () => {
                    const d = await request(API.backup, {
                      method: 'POST',
                      body: '{}',
                    });
                    if (d.backup_id) setRestoreId(String(d.backup_id));
                  }, 'Configuration backup created.')
                }
              >
                Create backup
              </button>
            </div>

            <div className="apro-restore-card">
              <div>
                <h4>Restore a previous configuration</h4>
                <p>
                  Enter the backup record ID returned or stored by the backup system.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();

                  if (
                    !confirm(
                      'Restore settings from this backup? Current configuration settings will be replaced. User data will not change.'
                    )
                  ) return;

                  doAction(async () => {
                    await request(API.restore, {
                      method: 'POST',
                      body: JSON.stringify({ backup_id: Number(restoreId) }),
                    });
                  }, 'Configuration restore completed.');
                }}
              >
                <input
                  type="number"
                  min="1"
                  placeholder="Backup record ID"
                  value={restoreId}
                  onChange={(e) => setRestoreId(e.target.value)}
                  required
                />
                <button className="apro-secondary" disabled={busy}>
                  Restore configuration
                </button>
              </form>
            </div>

            <div className="apro-note">
              For safety, restore is limited to completed configuration backups
              validated by the backend.
            </div>
          </div>
        )}

        {tab === 'Security report' && (
          <div className="apro-panel">
            <div className="apro-panel-head">
              <div>
                <h3>Security report</h3>
                <p>Restricted report for administrators and auditors.</p>
              </div>

              <button
                className="apro-secondary compact"
                onClick={() => {
                  if (!report) return;

                  const blob = new Blob(
                    [JSON.stringify(report, null, 2)],
                    { type: 'application/json' }
                  );
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'apro-security-report.json';
                  a.click();
                  URL.revokeObjectURL(a.href);
                }}
              >
                Export JSON
              </button>
            </div>

            {report ? (
              <>
                <div className="apro-report-banner">
                  <b>{report.report_title}</b>
                  <span>Generated {report.generated_at}</span>
                  <p>{report.security_notice}</p>
                </div>

                <div className="apro-report-facts">
                  <div>
                    <small>Users included</small>
                    <strong>{report.user_count}</strong>
                  </div>
                  <div>
                    <small>Password hash</small>
                    <strong>{report.password_security?.hash_algorithm || 'Argon2id'}</strong>
                  </div>
                  <div>
                    <small>Salt handling</small>
                    <strong>Unique per user</strong>
                  </div>
                  <div>
                    <small>Pepper</small>
                    <strong>Kept secret</strong>
                  </div>
                </div>

                <div className="apro-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>2FA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(report.users || []).map((u) => (
                        <tr key={u.id}>
                          <td>{u.id}</td>
                          <td>{u.username}</td>
                          <td>{u.email}</td>
                          <td>{u.role}</td>
                          <td>
                            {Number(u.two_factor_enabled) ? 'Enabled' : 'Disabled'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <Empty label="Report has not loaded yet." />
            )}
          </div>
        )}

        <footer className="apro-admin-footer">
          APRO Security System <span>·</span> Authenticated as {user?.email}
        </footer>
      </main>
    </div>
  );
}

function UserTable({ users, onEdit, onDelete }) {
  return (
    <div className="apro-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Account</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            {(onEdit || onDelete) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>
                <div className="apro-account-cell">
                  <span className="apro-mini-avatar">
                    {String(u.username || '?').slice(0, 1).toUpperCase()}
                  </span>
                  <span>
                    <b>{u.username}</b>
                    <small>ID #{u.id}</small>
                  </span>
                </div>
              </td>
              <td>{u.email}</td>
              <td><span className="apro-pill">{u.role}</span></td>
              <td>
                <span className={`apro-active ${Number(u.is_active) ? 'on' : ''}`}>
                  {Number(u.is_active) ? 'Active' : 'Inactive'}
                </span>
              </td>
              {(onEdit || onDelete) && (
                <td className="apro-actions-cell">
                  {onEdit && (
                    <button
                      className="apro-row-action"
                      onClick={() => onEdit(u)}
                    >
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      className="apro-row-action danger"
                      onClick={() => onDelete(u)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {!users.length && <Empty />}
    </div>
  );
}

function Empty({ label = 'No records to display.' }) {
  return (
    <div className="apro-empty">
      <span>◇</span>
      <p>{label}</p>
    </div>
  );
}
