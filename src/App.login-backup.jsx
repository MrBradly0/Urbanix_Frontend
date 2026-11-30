
import { useState } from 'react';
import './App.login-backup.css';

const API = '/api';

export default function Login({ onAuthenticated }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [preauthToken, setPreauthToken] = useState('');
  const [step, setStep] = useState('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [user, setUser] = useState(null);

  async function request(path, body) {
    const response = await fetch(`${API}/${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok || data.success !== true) {
      throw new Error(data.message || 'Request failed.');
    }

    return data;
  }

  async function handleLogin(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const loginData = await request('login.php', { email, password });
      const token = loginData.preauth_token;

      if (!token) {
        throw new Error('The login API did not return a temporary token.');
      }

      setPreauthToken(token);
      setUser(loginData.user ?? null);

      const otpData = await request('send-otp.php', {
        email,
        preauth_token: token,
      });

      setStep('otp');
      setMessage(otpData.message || 'Enter your verification code.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      setBusy(false);
      return;
    }

    try {
      const data = await request('register.php', {
        username,
        email,
        password: newPassword,
      });

      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setUsername('');
      setStep('login');
      setMessage(data.message || 'Account created. Sign in to continue.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  
const loadAdminUsers = async () => {
  if (!authToken) {
    Alert.alert('Session expired', 'Please sign in again.');
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(`${API_URL}/admin-users.php`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      Alert.alert(
        'Unable to load users',
        data.message || 'Could not retrieve user accounts.'
      );
      return;
    }

    setAdminUsers(Array.isArray(data.users) ? data.users : []);
  } catch {
    Alert.alert(
      'Connection Error',
      'Could not load users from the APRO server.'
    );
  } finally {
    setLoading(false);
  }
};


const handleCreateUser = async () => {
  if (!authToken) {
    Alert.alert('Session expired', 'Please sign in again.');
    return;
  }

  if (newUsername.trim().length < 3) {
    Alert.alert('Invalid username', 'Username must contain at least 3 characters.');
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
    Alert.alert('Invalid email', 'Enter a valid email address.');
    return;
  }

  if (newPassword.length < 12) {
    Alert.alert('Weak password', 'Password must contain at least 12 characters.');
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(`${API_URL}/admin-create-user.php`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        username: newUsername.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      Alert.alert(
        'Could not create user',
        data.message || 'The account could not be created.'
      );
      return;
    }

    Alert.alert('Success', `Account created for ${data.username}.`);

    setNewUsername('');
    setNewEmail('');
    setNewPassword('');
    setNewRole('user');
    setShowCreateUser(false);

    await loadAdminUsers();
  } catch {
    Alert.alert(
      'Connection Error',
      'Could not connect to the APRO server.'
    );
  } finally {
    setLoading(false);
  }
};


  async function handleVerify(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const data = await request('otp-verify.php', {
        email,
        otp,
        preauth_token: preauthToken,
        client: 'web',
      });

      const authenticatedUser = data.user ?? user;
      if (!authenticatedUser) {
        throw new Error('The verification response did not include your account.');
      }

      onAuthenticated(authenticatedUser);
      setPreauthToken('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function returnToLogin() {
    setStep('login');
    setPassword('');
    setOtp('');
    setPreauthToken('');
    setError('');
    setMessage('');
    setUser(null);
  }

  function showRegistration() {
    setError('');
    setMessage('');
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setStep('register');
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
          Multi-factor security enabled
        </div>
      </section>

      <section className="apro-form-panel">
        <div className="apro-form-wrap">
          <div className="mobile-brand">
            <div className="apro-logo">u</div>
            <span>URBANX | Premium Streetwear</span>
          </div>

          <p className="eyebrow">WELCOME TO URBANX </p>

          {step === 'login' && (
            <>
              <h2>Sign in to your account</h2>
              <p className="form-subtitle">
                Enter your credentials to continue securely.
              </p>

              <form onSubmit={handleLogin}>
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="username"
                  required
                />

                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />

                {error && <p className="notice error">{error}</p>}
                {message && <p className="notice">{message}</p>}

                <button type="submit" disabled={busy}>
                  {busy ? 'Signing in…' : 'Continue securely'}
                </button>
              </form>
              <p className="apro-auth-switch">
                New to URBANX?{' '}
                <button type="button" onClick={showRegistration}>
                  Create an account
                </button>
              </p>
            </>
          )}

          {step === 'register' && (
            <>
              <h2>Create your account</h2>
              <p className="form-subtitle">
                Join URBANX to browse and shop the latest drops.
              </p>

              <form onSubmit={handleRegister}>
                <label htmlFor="register-username">Username</label>
                <input
                  id="register-username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Choose a username"
                  autoComplete="username"
                  minLength={3}
                  maxLength={50}
                  pattern="[a-zA-Z0-9_.-]+"
                  title="Use letters, numbers, periods, underscores, or hyphens."
                  required
                />

                <label htmlFor="register-email">Email address</label>
                <input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  maxLength={150}
                  required
                />

                <label htmlFor="register-password">Password</label>
                <input
                  id="register-password"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 12 characters"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={1024}
                  required
                />

                <label htmlFor="confirm-password">Confirm password</label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your password again"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={1024}
                  required
                />

                {error && <p className="notice error">{error}</p>}

                <button type="submit" disabled={busy}>
                  {busy ? 'Creating account…' : 'Create account'}
                </button>
              </form>

              <p className="apro-auth-switch">
                Already have an account?{' '}
                <button type="button" onClick={returnToLogin}>
                  Sign in
                </button>
              </p>
            </>
          )}

          {step === 'otp' && (
            <>
              <h2>Two-factor verification</h2>
              <p className="form-subtitle">
                Enter the six-digit code to complete sign-in.
              </p>


              <form onSubmit={handleVerify}>
                <label htmlFor="otp">Verification code</label>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, ''))
                  }
                  placeholder="000000"
                  autoComplete="one-time-code"
                  required
                />

                {error && <p className="notice error">{error}</p>}
                {message && <p className="notice">{message}</p>}

                <button type="submit" disabled={busy || otp.length !== 6}>
                  {busy ? 'Verifying…' : 'Verify and sign in'}
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={returnToLogin}
                >
                  Back to sign in
                </button>
              </form>
            </>
          )}

          {step === 'complete' && (
            <>
              <h2>You're signed in</h2>
              <p className="form-subtitle">
                Two-factor verification succeeded and your web session
                has been created.
              </p>

              {user && (
                <div className="notice">
                  <strong>{user.username}</strong>
                  <br />
                  {user.email}
                  <br />
                  Role: <strong>{user.role}</strong>
                </div>
              )}

              {message && <p className="notice">{message}</p>}

              <p className="form-subtitle">
                Next, we'll build the dashboard and enforce role-based
                access to the APRO management features.
              </p>

              <button onClick={returnToLogin}>
                Sign out of this screen
              </button>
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
