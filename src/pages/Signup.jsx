import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import './Auth.css';

const Signup = () => {
    const [name, setName]           = useState('');
    const [email, setEmail]         = useState('');
    const [password, setPassword]   = useState('');
    const [error, setError]         = useState('');
    const [loading, setLoading]     = useState(false);
    const [success, setSuccess]     = useState(false);
    const [countdown, setCountdown] = useState(3);
    const navigate                  = useNavigate();
    const { signup }                = useAuth();

    useEffect(() => {
        if (!success) return;
        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) { clearInterval(timer); navigate('/login'); }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [success]);

    const validate = () => {
        if (!name.trim() || name.trim().length < 2)
            return 'Name must be at least 2 characters';
        if (!email.trim() || !email.includes('@'))
            return 'Please enter a valid email';
        if (password.length < 6)
            return 'Password must be at least 6 characters';
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const validationError = validate();
        if (validationError) { setError(validationError); return; }
        setLoading(true);
        try {
            const result = await signup({ name: name.trim(), email: email.trim(), password });
            if (result.success) { setSuccess(true); }
            else { setError(result.error || 'Signup failed. Please try again.'); }
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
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

                {/* ── RIGHT — Signup form ───────────────────────────── */}
                <div className="auth-box">

                    {success && (
                        <div className="success-popup">
                            <span className="success-popup-icon">🎉</span>
                            <div className="success-popup-title">Compte créé !</div>
                            <div className="success-popup-text">
                                Redirection vers la page de connexion dans {countdown}s...
                            </div>
                        </div>
                    )}

                    <div className="auth-header">
                        <h2 className="auth-title">Créer un compte</h2>
                        <p className="auth-subtitle">Rejoignez Datablist gratuitement</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        {error && <div className="auth-error">{error}</div>}

                        <Input
                            label="Name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe"
                            required
                            disabled={success}
                        />
                        <Input
                            label="Email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                            disabled={success}
                        />
                        <Input
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            disabled={success}
                        />

                        <Button type="submit" fullWidth disabled={loading || success}>
                            {loading ? 'Creating account...' : 'Create Account'}
                        </Button>
                    </form>

                    <div className="auth-footer">
                        <p>
                            Vous avez déjà un compte ?{' '}
                            <Link to="/login" className="auth-link">Se connecter</Link>
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Signup;