import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import './App.login-backup.css';
import AdminPanel from './AdminPanel.jsx';
import ManagerDashboard from './ManagerDashboard.jsx';
import AuditorDashboard from './AuditorDashboard.jsx';
import UserHome from './UserHome.jsx';

const API = '/api';

async function request(path, body) {
  const response = await fetch(`${API}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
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
}

export default function App() {
  const [step, setStep] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [setup, setSetup] = useState(null);
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [role, setRole] = useState('user');
  const [restoring, setRestoring] = useState(true);

  useEffect(() => {
    let token = null;
    try {
      token = localStorage.getItem('auth_token');
    } catch {
      /* ignore */
    }
    if (!token) {
      setRestoring(false);
      return;
    }
    fetch('/api/me.php', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.user) {
          setUser(d.user);
          setStep('complete');
        } else {
          try {
            localStorage.removeItem('auth_token');
          } catch {
            /* ignore */
          }
        }
      })
      .catch(() => {})
      .finally(() => setRestoring(false));
  }, []);

  function go(next, msg = '') {
    setStep(next);
    setCode('');
    setError('');
    setMessage(msg);
  }

    function clearForm() {
    setFullName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setCode('');
    setRole('user');
    setSetup(null);
  }

  async function run(action) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const handleRegister = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    run(async () => {
      const data = await request('register.php', { full_name: fullName.trim(), email, password, role });
      setSetup({ uri: data.otpauth_uri, secret: data.secret });
      setConfirmPassword('');
      setPassword('');
      go('setup', data.message);
    });
  };

  const handleSetup = (e) => {
    e.preventDefault();
    run(async () => {
      const data = await request('totp_setup.php', { email, code });
      setSetup(null);
      clearForm();
      go('login', data.message || 'Authenticator linked. Sign in to continue.');
    });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    run(async () => {
      const data = await request('login.php', { email, password });
      if (data.requires_setup) {
        setSetup({ uri: data.otpauth_uri, secret: data.secret });
        go('setup', 'Link your authenticator app to finish setting up this account.');
      } else if (data.requires_2fa) {
        go('twofa');
      } else {
        throw new Error('Unexpected response from the server.');
      }
    });
  };

  const handleTwoFactor = (e) => {
    e.preventDefault();
    run(async () => {
      const data = await request('login.php', { email, password, code });
      try {
        localStorage.setItem('auth_token', data.token);
      } catch {
        /* storage unavailable */
      }
      setUser(data.user ?? null);
      setPassword('');
      clearForm();
      go('complete', data.message || 'Login successful.');
    });
  };

  function signOut() {
    clearForm();
    try {
      localStorage.removeItem('auth_token');
    } catch {
      /* ignore */
    }
    setUser(null);
    setPassword('');
    go('login');
  }

  if (restoring) return null;
  if (step === 'complete' && user?.role === 'admin') {
    return <AdminPanel user={user} onSignOut={signOut} />;
  }
  if (step === 'complete' && user?.role === 'manager') {
    return <ManagerDashboard initialUser={user} onSignOut={signOut} />;
  }
  if (step === 'complete' && user?.role === 'auditor') {
    return <AuditorDashboard initialUser={user} onSignOut={signOut} />;
  }
  if (step === 'complete' && user) {
    return <UserHome user={user} onSignOut={signOut} />;
  }

  return (
    <main className="apro-page">
      <section className="apro-brand-panel">
        <div className="apro-brand">
          <div className="apro-logo">u</div>
          <span>URBANX | Premium Streetwear</span>
        </div>
        <div className="apro-brand-copy">
          <p className="eyebrow">SECURE ACCESS PLATFORM</p>
          <h1>Your security.<br />Your control.</h1>
          <p>
            A centralized platform for identity protection,
            role-based access, and security monitoring.
          </p>
        </div>
        <div className="apro-brand-footer">
          <span className="status-dot" />
          Authenticator-app 2FA enabled
        </div>
      </section>

      <section className="apro-form-panel">
        <div className="apro-form-wrap">
          <div className="mobile-brand">
            <div className="apro-logo">u</div>
            <span>URBANX | Premium Streetwear</span>
          </div>

          <p className="eyebrow">WELCOME TO URBANX</p>

          {step === 'login' && (
            <>
              <h2>Sign in to your account</h2>
              <p className="form-subtitle">Enter your credentials to continue securely.</p>
              <form onSubmit={handleLogin}>
                <label htmlFor="email">Email address</label>
                <input id="email" type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com" autoComplete="username" required />

                <label htmlFor="password">Password</label>
                <input id="password" type="password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password" autoComplete="current-password" required />

                {error && <p className="notice error">{error}</p>}
                {message && <p className="notice">{message}</p>}

                <button type="submit" disabled={busy}>
                  {busy ? 'Checking...' : 'Continue securely'}
                </button>
              </form>
              <p className="apro-auth-switch">
                New to URBANX?{' '}
                <button type="button" onClick={() => { clearForm(); go('register'); }}>Create an account</button>
              </p>
            </>
          )}

          {step === 'register' && (
            <>
              <h2>Create your account</h2>
              <p className="form-subtitle">Join URBANX to browse and shop the latest drops.</p>
              <form onSubmit={handleRegister}>
                <label htmlFor="full-name">Full name</label>
                <input id="full-name" type="text" value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name" autoComplete="name" maxLength={100} required />

                <label htmlFor="register-email">Email address</label>
                <input id="register-email" type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com" autoComplete="email" maxLength={150} required />

                <label htmlFor="register-role">Account type</label>
                <select id="register-role" value={role} onChange={(e) => setRole(e.target.value)} required>
                  <option value="user">User</option>
                  <option value="manager">Manager</option>
                  <option value="auditor">Auditor</option>
                </select><label htmlFor="register-password">Password</label>
                <input id="register-password" type="password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters" autoComplete="new-password"
                  minLength={8} maxLength={1024} required />

                <label htmlFor="confirm-password">Confirm password</label>
                <input id="confirm-password" type="password" value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter your password again" autoComplete="new-password"
                  minLength={8} maxLength={1024} required />

                {error && <p className="notice error">{error}</p>}

                <button type="submit" disabled={busy}>
                  {busy ? 'Creating account...' : 'Create account'}
                </button>
              </form>
              <p className="apro-auth-switch">
                Already have an account?{' '}
                <button type="button" onClick={() => { clearForm(); go('login'); }}>Sign in</button>
              </p>
            </>
          )}

          {step === 'setup' && setup && (
            <>
              <h2>Set up your authenticator</h2>
              <p className="form-subtitle">
                Open an authenticator app on your phone (Google Authenticator, Microsoft
                Authenticator, Authy...), scan this QR code, then enter the 6-digit code it shows.
              </p>
              <div style={{ background: '#fff', padding: 12, display: 'inline-block', borderRadius: 8, margin: '8px 0' }}>
                <QRCodeSVG value={setup.uri} size={192} bgColor="#ffffff" fgColor="#000000" />
              </div>
              <p className="form-subtitle">
                Can't scan? Enter this key manually:<br />
                <strong style={{ wordBreak: 'break-all' }}>{setup.secret}</strong>
              </p>
              <form onSubmit={handleSetup}>
                <label htmlFor="setup-code">Code from the app</label>
                <input id="setup-code" type="text" inputMode="numeric" pattern="[0-9]{6}"
                  maxLength={6} value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000" autoComplete="one-time-code" required />

                {error && <p className="notice error">{error}</p>}
                {message && <p className="notice">{message}</p>}

                <button type="submit" disabled={busy || code.length !== 6}>
                  {busy ? 'Verifying...' : 'Confirm and continue'}
                </button>
                <button type="button" className="secondary-button" onClick={() => { clearForm(); go('login'); }}>
                  Back to sign in
                </button>
              </form>
            </>
          )}

          {step === 'twofa' && (
            <>
              <h2>Two-factor verification</h2>
              <p className="form-subtitle">Enter the 6-digit code from your authenticator app.</p>
              <form onSubmit={handleTwoFactor}>
                <label htmlFor="code">Authenticator code</label>
                <input id="code" type="text" inputMode="numeric" pattern="[0-9]{6}"
                  maxLength={6} value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000" autoComplete="one-time-code" required />

                {error && <p className="notice error">{error}</p>}

                <button type="submit" disabled={busy || code.length !== 6}>
                  {busy ? 'Verifying...' : 'Verify and sign in'}
                </button>
                <button type="button" className="secondary-button"
                  onClick={() => { clearForm(); go('login'); }}>
                  Back to sign in
                </button>
              </form>
            </>
          )}

          {step === 'complete' && (
            <>
              <h2>You're signed in</h2>
              <p className="form-subtitle">Your login was successful.</p>
              {user && (
                <div className="notice">
                  <strong>{user.full_name}</strong>
                  <br />
                  {user.email}
                  <br />
                  Role: <strong>{user.role}</strong>
                </div>
              )}
              <button onClick={signOut}>Sign out</button>
            </>
          )}

          <p className="security-caption">
            Protected by APRO authentication and access controls.
          </p>
        </div>
      </section>
    </main>
  );
}