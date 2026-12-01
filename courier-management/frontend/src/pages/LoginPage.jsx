import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
  LogIn,
} from 'lucide-react';
import { loginAdmin, saveAuthSession } from '../services/api';

export default function LoginPage({ isAuthenticated, onLoginSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  function validateForm() {
    if (!email.trim() || !password) {
      return 'Please enter both your admin email and password.';
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      const data = await loginAdmin({
        email: email.trim(),
        password,
      });

      saveAuthSession(data.token, data.user);
      onLoginSuccess(data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function fillDemoCredentials() {
    setEmail('admin@courier.com');
    setPassword('Admin@123');
    setError('');
  }

  return (
    <div className="login-page">
      <div className="login-wrapper">
        <div className="login-brand-panel">
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(255,255,255,0.14)',
                padding: '6px 12px',
                borderRadius: '999px',
                fontSize: '0.8rem',
                fontWeight: 600,
                marginBottom: '20px',
              }}
            >
              <ShieldCheck size={16} />
              JWT Secured Admin Portal
            </div>
            <h1>Courier Management System</h1>
            <p>
              Manage parcel bookings, schedule courier pickups, update live
              delivery statuses, and monitor operations from one dashboard.
            </p>

            <ul className="login-features">
              <li>
                <CheckCircle2 size={18} />
                Real-time MongoDB analytics &amp; parcel records
              </li>
              <li>
                <CheckCircle2 size={18} />
                Automatic unique Tracking ID generation
              </li>
              <li>
                <CheckCircle2 size={18} />
                End-to-end pickup &amp; delivery workflow
              </li>
            </ul>
          </div>

          <p style={{ fontSize: '0.8rem', opacity: 0.8, marginTop: '28px' }}>
            SwiftTrack Logistics • Task ID 25
          </p>
        </div>

        <div className="login-form-panel">
          <h2>Admin Sign In</h2>
          <p className="login-form-sub">
            Enter your administrator credentials to access the dashboard.
          </p>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label htmlFor="admin-email" className="form-label">
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                className="form-control"
                placeholder="admin@courier.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label htmlFor="admin-password" className="form-label">
                Password
              </label>
              <div className="password-input-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  style={{ paddingRight: '40px' }}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              <LogIn size={18} />
              {loading ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="demo-credentials-box">
            <strong>Demo Admin Credentials</strong>
            <div>Email: <code>admin@courier.com</code></div>
            <div>Password: <code>Admin@123</code></div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ marginTop: '10px' }}
              onClick={fillDemoCredentials}
            >
              Use Demo Credentials
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
