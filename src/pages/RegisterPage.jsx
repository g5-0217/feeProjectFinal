

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, demoLogin } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [year, setYear] = useState('1st Year');
  const [accountType, setAccountType] = useState('student');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Password strength meter
  const getPasswordStrength = () => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const strength = getPasswordStrength();
  const strengthLabels = ['Too Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const strengthColors = ['#ef4444', '#ef4444', '#fbbf24', '#4ade80', '#4ade80'];

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Please accept the Terms & Conditions to proceed.');
      return;
    }

    register({
      name: fullName.trim(),
      rollNo: rollNo.trim() || `ID-${Math.floor(100000 + Math.random() * 900000)}`,
      email: email.trim(),
      department,
      year,
      role: accountType
    });

    navigate('/dashboard');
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
              <span className="auth-carousel-dot active" />
              <span className="auth-carousel-dot inactive" />
              <span className="auth-carousel-dot inactive" />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: REGISTRATION FORM */}
        <div className="auth-right-panel">
          <h1 className="auth-title">Create an account</h1>
          <div className="auth-subtitle">
            Already have an account? <Link to="/login">Log in</Link>
          </div>

          {errorMsg && (
            <div className="alert-box error" style={{ marginBottom: 14 }}>
              ⚠️ {errorMsg}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {/* Full Name & Account Type Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12 }}>
              <div className="auth-group">
                <label className="auth-label" htmlFor="regFullName">Full Name *</label>
                <div className="auth-input-wrapper">
                  <input
                    id="regFullName"
                    type="text"
                    className="auth-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    required
                  />
                </div>
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="regAccountType">Persona</label>
                <select
                  id="regAccountType"
                  className="auth-select"
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                  <option value="guest">Guest</option>
                </select>
              </div>
            </div>

            {/* Roll Number & Email Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="auth-group">
                <label className="auth-label" htmlFor="regRollNo">Student / Member ID</label>
                <div className="auth-input-wrapper">
                  <input
                    id="regRollNo"
                    type="text"
                    className="auth-input"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="e.g. 2210990421"
                  />
                </div>
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="regEmail">Email Address *</label>
                <div className="auth-input-wrapper">
                  <input
                    id="regEmail"
                    type="email"
                    className="auth-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Department & Year (if university member) */}
            {accountType !== 'guest' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 12 }}>
                <div className="auth-group">
                  <label className="auth-label" htmlFor="regDepartment">Department</label>
                  <select
                    id="regDepartment"
                    className="auth-select"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    <option value="Computer Science & Engineering">CSE / Tech</option>
                    <option value="Electronics & Communication">ECE</option>
                    <option value="Mechanical & Mechatronics">Mechanical</option>
                    <option value="Business School & Management">Business / MBA</option>
                    <option value="School of Planning & Architecture">Architecture</option>
                    <option value="Mass Communication & Media">Media Studies</option>
                  </select>
                </div>

                <div className="auth-group">
                  <label className="auth-label" htmlFor="regYear">Year</label>
                  <select
                    id="regYear"
                    className="auth-select"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </div>
              </div>
            )}

            {/* Password & Confirm Password */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="auth-group">
                <label className="auth-label" htmlFor="regPassword">Password *</label>
                <div className="auth-input-wrapper">
                  <input
                    id="regPassword"
                    type={showPassword ? 'text' : 'password'}
                    className="auth-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    required
                  />
                </div>
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="regConfirmPassword">Confirm Password *</label>
                <div className="auth-input-wrapper">
                  <input
                    id="regConfirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    className="auth-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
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
            </div>

            {/* Password Strength Indicator */}
            {password && (
              <div style={{ marginTop: -4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#9b96a4', marginBottom: 4 }}>
                  <span>Strength: <strong style={{ color: strengthColors[strength] }}>{strengthLabels[strength]}</strong></span>
                  <span>{confirmPassword && (password === confirmPassword ? '✅ Matches' : '❌ Mismatch')}</span>
                </div>
                <div style={{ height: 3, background: 'rgba(255, 255, 255, 0.08)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{
                    width: `${(strength / 4) * 100}%`,
                    height: '100%',
                    background: strengthColors[strength],
                    transition: 'all 0.3s ease'
                  }} />
                </div>
              </div>
            )}

            {/* Terms & Conditions Checkbox (Exact match to mockup) */}
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12.5, color: '#c4bfd3', cursor: 'pointer', marginTop: 2 }}>
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                style={{ accentColor: '#7952e4', cursor: 'pointer' }}
                required
              />
              <span>
                I agree to the <span style={{ color: '#9d81f2', textDecoration: 'underline' }}>Terms & Conditions</span> and Campus Code of Conduct
              </span>
            </label>

            {/* Submit Button */}
            <button type="submit" className="auth-primary-btn">
              Create account →
            </button>
          </form>

          {/* Divider */}
          <div className="auth-divider">
            <span>Or register with</span>
          </div>

          {/* Social Row with official SVGs */}
          <div className="auth-social-row">
            <button
              type="button"
              className="auth-social-btn"
              onClick={() => {
                demoLogin('student');
                navigate('/dashboard');
              }}
              title="Instant Google Registration"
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
              onClick={() => {
                demoLogin('guest');
                navigate('/dashboard');
              }}
              title="Instant Apple Registration"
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
              onClick={() => {
                demoLogin('student');
                navigate('/dashboard');
              }}
            >
              ⚡ 1-Click Login as Student (Aarav Mehta · 2210990421)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
