import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import './Auth.css';

const Login = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const navigate                = useNavigate();
  const { login }               = useAuth();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = login(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-split">

        {/* ── LEFT — About ─────────────────────────────────── */}
        <div className="auth-about">
          <div className="auth-about-inner">
            <span className="auth-about-badge">ISI-M1-DSIA · A&amp;P</span>
            <h1 className="auth-brand">Datablist</h1>
            <p className="auth-tagline">
              Clean, convert and understand your data — instantly.
            </p>

            <div className="auth-features">
              <div className="auth-feature">
                <span className="auth-feature-icon">⚡</span>
                <div>
                  <strong>Smart Cleaning</strong>
                  <p>Auto-detects column types, fills missing values with statistically sound replacements, and removes extreme outliers.</p>
                </div>
              </div>
              <div className="auth-feature">
                <span className="auth-feature-icon">🔍</span>
                <div>
                  <strong>Instant Diagnostic</strong>
                  <p>Before any change, get a full breakdown — completeness, duplicates, outliers — column by column.</p>
                </div>
              </div>
              <div className="auth-feature">
                <span className="auth-feature-icon">🔄</span>
                <div>
                  <strong>Format Conversion</strong>
                  <p>Switch between CSV, Excel and JSON in one click. No data loss, no manual reformatting.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT — Auth form ─────────────────────────────── */}
        <div className="auth-box">
          <div className="auth-header">
            <h2 className="auth-title">Welcome back</h2>
            <p className="auth-subtitle">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="auth-error">{error}</div>}

            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />

            <Button type="submit" fullWidth>
              Sign In
            </Button>
          </form>

          <div className="auth-footer">
            <p>
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="auth-link">
                Sign up
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;