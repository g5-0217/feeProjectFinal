

import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { onCampusEvents, oslClubs, osaClubs, nssUnits } from '../data/eventsData';
import EventCard from '../components/events/EventCard';
import ClubCard from '../components/events/ClubCard';
import SearchBar from '../components/common/SearchBar';
import TicketBookingModal from '../components/events/TicketBookingModal';
import EventWeatherWidget from '../components/events/EventWeatherWidget';
import { useAuth } from '../context/AuthContext';

const EVENT_CATEGORIES = ['all', 'Social', 'Workshop', 'Competition', 'Cultural', 'Sports'];

export default function OnCampusPage() {
  const { user, isUniversityMember, verifyUniversityCredentials, demoLogin, logout } = useAuth();

  // University gate form states
  const [rollOrEmail, setRollOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showGatePassword, setShowGatePassword] = useState(false);
  const [gateError, setGateError] = useState('');

  // Event filter states
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [clubFilter, setClubFilter] = useState('all'); // all, OSL, OSA

  // Active Modals
  const [activeBookingEvent, setActiveBookingEvent] = useState(null);

  // Handle university credentials verification
  const handleUniversityLogin = (e) => {
    e.preventDefault();
    setGateError('');

    if (!rollOrEmail.trim()) {
      setGateError('Please enter your University Roll Number or official email.');
      return;
    }
    if (!password.trim()) {
      setGateError('Please enter your university account password.');
      return;
    }

    verifyUniversityCredentials(rollOrEmail, password);
  };

  // Memoized on-campus event filtering
  const filteredEvents = useMemo(() => {
    return onCampusEvents.filter(event => {
      const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        event.title.toLowerCase().includes(q) || 
        event.venue.toLowerCase().includes(q) || 
        event.club.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Memoized club filtering
  const filteredClubs = useMemo(() => {
    let list = [];
    if (clubFilter === 'all') {
      list = [
        ...oslClubs.map(c => ({ ...c, src: 'OSL' })),
        ...osaClubs.map(c => ({ ...c, src: 'OSA' }))
      ];
    } else if (clubFilter === 'OSL') {
      list = oslClubs.map(c => ({ ...c, src: 'OSL' }));
    } else {
      list = osaClubs.map(c => ({ ...c, src: 'OSA' }));
    }
    return list;
  }, [clubFilter]);

  // =========================================================
  // GATE VIEW: Redesigned with Modern Split-Card Layout
  // =========================================================
  if (!isUniversityMember) {
    return (
      <div className="auth-page-container" id="main-content">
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
                <span className="auth-carousel-dot active" />
                <span className="auth-carousel-dot inactive" />
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: UNIVERSITY AUTHENTICATION FORM */}
          <div className="auth-right-panel">
            <h1 className="auth-title">University Portal Access</h1>
            <div className="auth-subtitle">
              Verified campus students & faculty only. <Link to="/register">New student? Register</Link>
            </div>

            <p style={{ color: '#8b8699', fontSize: '13px', lineHeight: 1.5, marginBottom: '18px' }}>
              Exclusive university concerts, hackathons, club sessions, and venue facilities require university credentials.
            </p>

            {gateError && (
              <div className="alert-box error" style={{ marginBottom: 14 }}>
                ⚠️ {gateError}
              </div>
            )}

            <form className="auth-form" onSubmit={handleUniversityLogin}>
              <div className="auth-group">
                <label className="auth-label" htmlFor="gateRoll">
                  Student Roll Number or University Email
                </label>
                <div className="auth-input-wrapper">
                  <input
                    id="gateRoll"
                    type="text"
                    className="auth-input"
                    placeholder="e.g. 2210990421 or aarav@chitkara.edu.in"
                    value={rollOrEmail}
                    onChange={(e) => setRollOrEmail(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="gatePassword">
                  University Portal Password
                </label>
                <div className="auth-input-wrapper">
                  <input
                    id="gatePassword"
                    type={showGatePassword ? 'text' : 'password'}
                    className="auth-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="auth-input-toggle"
                    onClick={() => setShowGatePassword(!showGatePassword)}
                    aria-label={showGatePassword ? "Hide password" : "Show password"}
                  >
                    {showGatePassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              <button type="submit" className="auth-primary-btn" style={{ marginTop: '6px' }}>
                Verify University Access →
              </button>
            </form>

            <div className="auth-divider">
              <span>Or authenticate via campus SSO</span>
            </div>

            {/* SSO buttons */}
            <div className="auth-social-row">
              <button
                type="button"
                className="auth-social-btn"
                onClick={() => demoLogin('student')}
                title="Campus Google SSO"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                </svg>
                <span>Google Campus</span>
              </button>
              <button
                type="button"
                className="auth-social-btn"
                onClick={() => demoLogin('faculty')}
                title="Faculty SSO Portal"
              >
                <span>🏛️ Faculty SSO</span>
              </button>
            </div>

            {/* Quick Demo Student Access Button */}
            <div className="auth-demo-bar">
              <div className="auth-demo-label">Evaluator Quick Access (1-Click Unlock):</div>
              <button
                type="button"
                className="auth-demo-btn"
                onClick={() => demoLogin('student')}
              >
                ⚡ 1-Click Login as Student (Aarav Mehta · 2210990421)
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // UNLOCKED VIEW: Full On-Campus Portal
  // =========================================================
  return (
    <div id="main-content">
      {/* VERIFIED STUDENT BANNER */}
      <div style={{
        background: 'rgba(74, 222, 128, 0.08)',
        borderBottom: '1px solid rgba(74, 222, 128, 0.25)',
        padding: '12px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)' }} />
          <span style={{ color: '#fff', fontWeight: 600 }}>
            {user.name} ({user.rollNo})
          </span>
          <span style={{ color: 'var(--muted)', fontSize: 12 }}>
            · {user.department} ({user.year})
          </span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link to="/dashboard" className="btn btn-sm btn-outline">
            Member Dashboard
          </Link>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={logout}
            style={{ color: 'var(--red)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
          >
            Lock / Log Out
          </button>
        </div>
      </div>

      {/* PAGE HEADER */}
      <header className="page-head">
        <div className="eyebrow">01 — ON CAMPUS PORTAL</div>
        <h1>Everything <em>inside.</em></h1>
        <p>Live campus concerts, technical hackathons, student clubs, and bookable venue spaces.</p>
      </header>

      {/* SECTION 1: WHAT'S ON */}
      <section className="section" aria-label="On-Campus Events">
        <div className="section-title">
          <span className="idx">01 / Events</span>
          <h2>What's on</h2>
          <span className="count" id="eventsCount">{filteredEvents.length} events</span>
        </div>

        {/* Live Event Weather Radar */}
        <EventWeatherWidget initialCity="Chandigarh" />

        {/* Search Bar with '/' keyboard shortcut */}
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="🔍 Search on-campus events by title, venue, or host club (or press '/')..."
        />

        {/* Category Filters */}
        <div className="filters" role="tablist" aria-label="Event Categories">
          {EVENT_CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
              role="tab"
              aria-selected={selectedCategory === cat}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>

        {/* Events Grid */}
        <div className="events-grid">
          {filteredEvents.length > 0 ? (
            filteredEvents.map(event => (
              <EventCard
                key={event.id}
                event={event}
                onQuickBook={(ev) => setActiveBookingEvent(ev)}
              />
            ))
          ) : (
            <div className="no-results" style={{ gridColumn: '1 / -1' }}>
              <h3>No matching events found</h3>
              <p>Try clearing your category filter or search query.</p>
              <button 
                className="btn btn-sm btn-outline" 
                onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }}
                style={{ marginTop: 12 }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2: CLUBS & ORGANIZATIONS */}
      <section className="section" aria-label="University Student Clubs" style={{ borderTop: '1px solid var(--border)', paddingTop: 60 }}>
        <div className="section-title">
          <span className="idx">02 / Communities</span>
          <h2>Student Clubs & Societies</h2>
          <span className="count">{filteredClubs.length} active units</span>
        </div>

        {/* Club Filter Chips */}
        <div className="filters" style={{ marginBottom: 28 }}>
          <button 
            className={`chip ${clubFilter === 'all' ? 'active' : ''}`}
            onClick={() => setClubFilter('all')}
          >
            All Clubs
          </button>
          <button 
            className={`chip ${clubFilter === 'OSL' ? 'active' : ''}`}
            onClick={() => setClubFilter('OSL')}
          >
            OSL (Student Leadership)
          </button>
          <button 
            className={`chip ${clubFilter === 'OSA' ? 'active' : ''}`}
            onClick={() => setClubFilter('OSA')}
          >
            OSA (Student Activities)
          </button>
        </div>

        <div className="clubs-grid">
          {filteredClubs.map((club, idx) => (
            <ClubCard key={`${club.name}-${idx}`} club={club} />
          ))}
        </div>
      </section>

      {/* Ticket Booking Modal */}
      <TicketBookingModal
        event={activeBookingEvent}
        isOpen={Boolean(activeBookingEvent)}
        onClose={() => setActiveBookingEvent(null)}
      />
    </div>
  );
}
