

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/common/Modal';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, demoLogin, isAuthenticated } = useAuth();

  // Redirect if already authenticated
  const from = location.state?.from?.pathname || '/dashboard';
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Form State
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student'); // student, faculty, guest
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const identifierInputRef = useRef(null);

  useEffect(() => {
    identifierInputRef.current?.focus();
  }, []);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmed = identifier.trim();
    if (!trimmed) {
      setErrorMsg('Please enter your Student Roll Number or registered Email.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Please enter your password.');
      return;
    }

    login({
      name: trimmed.includes('@') ? trimmed.split('@')[0].replace('.', ' ').toUpperCase() : "Aarav Mehta",
      rollNo: /^\d+$/.test(trimmed) ? trimmed : "2210990421",
      email: trimmed.includes('@') ? trimmed : `${trimmed}@chitkara.edu.in`,
      department: role === 'student' ? "Computer Science & Engineering" : role === 'faculty' ? "Faculty of Applied Sciences" : "Public Attendee",
      year: role === 'student' ? "3rd Year" : role === 'faculty' ? "Professor" : "Guest",
      role: role,
      isUniversityMember: role !== 'guest'
    }, rememberMe);

    navigate(from, { replace: true });
  };

  const handleDemo = (persona) => {
    demoLogin(persona);
    navigate(from, { replace: true });
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (forgotEmail.includes('@')) {
      setForgotSent(true);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-split-card">
        {/* LEFT PANEL: ATMOSPHERIC BANNER (Matching Mockup) */}
        <div 
          className="auth-left-banner"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=85')`
          }}
        >
          <div className="auth-banner-top">
            <div className="auth-banner-logo">
              NEXUS<span>®</span>
            </div>
            <Link to="/" className="auth-back-pill">
              Back to website ↗
            </Link>
          </div>

          <div className="auth-banner-bottom">
            <h2 className="auth-banner-tagline">
              Capturing Moments,<br />Creating Memories
            </h2>
            <div className="auth-carousel-dots">
              <span className="auth-carousel-dot inactive" />
              <span className="auth-carousel-dot inactive" />
              <span className="auth-carousel-dot active" />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: AUTHENTICATION FORM */}
        <div className="auth-right-panel">
          <h1 className="auth-title">Welcome back</h1>
          <div className="auth-subtitle">
            Don't have an account? <Link to="/register">Create an account</Link>
          </div>

          {errorMsg && (
            <div className="alert-box error" style={{ marginBottom: 14 }}>
              ⚠️ {errorMsg}
            </div>
          )}

          <form className="auth-form" onSubmit={handleLoginSubmit}>
            {/* Identifier Input */}
            <div className="auth-group">
              <label className="auth-label" htmlFor="userIdentifier">
                Email or Student Roll Number
              </label>
              <div className="auth-input-wrapper">
                <input
                  ref={identifierInputRef}
                  id="userIdentifier"
                  type="text"
                  className="auth-input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. 2210990421 or aarav@chitkara.edu.in"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="auth-group">
              <label className="auth-label" htmlFor="userPassword">
                Password
              </label>
              <div className="auth-input-wrapper">
                <input
                  id="userPassword"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="auth-input-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px', marginTop: 2 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: '#c4bfd3' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ accentColor: '#7952e4', cursor: 'pointer' }}
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => { setForgotOpen(true); setForgotSent(false); }}
                style={{ background: 'none', border: 'none', color: '#9d81f2', cursor: 'pointer', fontSize: '12.5px', padding: 0, fontFamily: 'inherit' }}
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button type="submit" className="auth-primary-btn">
              Sign In →
            </button>
          </form>

          {/* Divider */}
          <div className="auth-divider">
            <span>Or sign in with</span>
          </div>

          {/* Social Buttons (matching screenshot with crisp SVGs) */}
          <div className="auth-social-row">
            <button
              type="button"
              className="auth-social-btn"
              onClick={() => handleDemo('student')}
              title="Instant Google / SSO Login"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
              </svg>
              <span>Google</span>
            </button>
            <button
              type="button"
              className="auth-social-btn"
              onClick={() => handleDemo('guest')}
              title="Instant Apple / Guest Login"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.99.6-2.63 1.35-.57.65-1.06 1.72-.93 2.74 1.01.08 2.03-.49 2.64-1.24"/>
              </svg>
              <span>Apple</span>
            </button>
          </div>

          {/* 1-Click Fast Evaluator Login */}
          <div className="auth-demo-bar">
            <div className="auth-demo-label">Evaluator 1-Click Instant Unlock:</div>
            <button
              type="button"
              className="auth-demo-btn"
              onClick={() => handleDemo('student')}
            >
              ⚡ 1-Click Login as Student (Aarav Mehta · 2210990421)
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} title="Reset Password">
        {forgotSent ? (
          <div style={{ textAlign: 'center', padding: '16px 8px' }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>📩</div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 22, color: '#fff', marginBottom: 8, fontWeight: 700 }}>
              Recovery Link Sent
            </h3>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>
              We've dispatched password recovery instructions to <strong>{forgotEmail}</strong>.
            </p>
            <button className="auth-primary-btn" onClick={() => setForgotOpen(false)}>
              Return to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit}>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 18 }}>
              Enter the email address registered with your NEXUS account. We'll send you an instant reset link.
            </p>
            <div className="auth-group" style={{ marginBottom: 16 }}>
              <label className="auth-label" htmlFor="forgotEmailInput">Registered Email</label>
              <input
                id="forgotEmailInput"
                type="email"
                className="auth-input"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="student@chitkara.edu.in"
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="button" className="btn btn-outline" onClick={() => setForgotOpen(false)} style={{ flex: 1 }}>
                Cancel
              </button>
              <button type="submit" className="auth-primary-btn" style={{ flex: 2, marginTop: 0 }}>
                Send Reset Link →
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
