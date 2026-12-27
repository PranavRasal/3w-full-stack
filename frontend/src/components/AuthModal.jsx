import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ isOpen, initialMode = 'login', onClose, onSuccess }) {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const isSignup = mode === 'signup';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = isSignup
        ? await signup({ email, password, username, displayName })
        : await login({ email, password });

      onSuccess?.(res.message || (isSignup ? 'Account created!' : 'Welcome back!'));
      onClose();
      setEmail('');
      setPassword('');
      setUsername('');
      setDisplayName('');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoCredentials() {
    setMode('login');
    setEmail('ananya@demo.taskplanet.app');
    setPassword('Password@123');
    setError('');
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{isSignup ? 'Create Account' : 'Welcome Back'}</h2>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${!isSignup ? 'auth-tab--active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`auth-tab ${isSignup ? 'auth-tab--active' : ''}`}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
          >
            Sign Up
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="auth-displayname">
                  Display Name
                </label>
                <input
                  id="auth-displayname"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Pranav Rasal"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="auth-username">
                  Username
                </label>
                <input
                  id="auth-username"
                  type="text"
                  className="form-input"
                  placeholder="e.g. pranav_dev"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                  }
                  minLength={3}
                  maxLength={24}
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="form-input"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <button type="submit" className="primary-btn" disabled={submitting}>
            {submitting && <Loader2 size={16} className="spin" />}
            <span>{isSignup ? 'Sign Up & Claim +25 Pts' : 'Login to Social'}</span>
          </button>
        </form>

        {!isSignup && (
          <div className="demo-credentials">
            <span>Demo user (after running seed script)</span>
            <button type="button" className="demo-fill-btn" onClick={fillDemoCredentials}>
              Auto-fill
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
