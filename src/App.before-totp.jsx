import { useState } from 'react';
import './App.login-backup.css';

const API = '/api';

async function request(path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API}/${path}`, {
    method: 'POST',
    headers,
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
  const [otp, setOtp] = useState('');
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  function go(next, msg = '') {
    setStep(next);
    setError('');
    setMessage(msg);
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
      const data = await request('register.php', {
        full_name: fullName.trim(),
        email,
        password,
      });
      setConfirmPassword('');
      go('verify', data.message || 'Check your email for the 6-digit code.');
    });
  };

  const handleVerify = (e) => {
    e.preventDefault();
    run(async () => {
      const data = await request('verify_otp.php', { email, otp });
      setOtp('');
      go('login', data.message || 'Email verified. You can now sign in.');
    });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    run(async () => {
      try {
        const data = await request('login.php', { email, password });
        try {
          localStorage.setItem('auth_token', data.token);
        } catch {
          /* storage unavailable */
        }
        setUser(data.user ?? null);
        setPassword('');
        go('complete', data.message || 'Login successful.');
      } catch (err) {
        if (/verify your email/i.test(err.message)) {
          go('verify', 'Please enter the 6-digit code that was emailed to you.');
          return;
        }
        throw err;
      }
    });
  };

  function signOut() {
    try {
      localStorage.removeItem('auth_token');
    } catch {
      /* ignore */
    }
    setUser(null);
    setPassword('');
    go('login');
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
          Email verification enabled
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
                  {busy ? 'Signing in...' : 'Continue securely'}
                </button>
              </form>
              <p className="apro-auth-switch">
                New to URBANX?{' '}
                <button type="button" onClick={() => go('register')}>Create an account</button>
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

                <label htmlFor="register-password">Password</label>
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
                <button type="button" onClick={() => go('login')}>Sign in</button>
              </p>
            </>
          )}

          {step === 'verify' && (
            <>
              <h2>Verify your email</h2>
              <p className="form-subtitle">
                Enter the six-digit code we sent to {email || 'your email'}.
              </p>
              <form onSubmit={handleVerify}>
                <label htmlFor="otp">Verification code</label>
                <input id="otp" type="text" inputMode="numeric" pattern="[0-9]{6}"
                  maxLength={6} value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000" autoComplete="one-time-code" required />

                {error && <p className="notice error">{error}</p>}
                {message && <p className="notice">{message}</p>}

                <button type="submit" disabled={busy || otp.length !== 6}>
                  {busy ? 'Verifying...' : 'Verify email'}
                </button>
                <button type="button" className="secondary-button" onClick={() => go('login')}>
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