

import React from 'react';
import { Link } from 'react-router-dom';
import { useSavedEvents } from '../../context/SavedEventsContext';
import { useIsEventLive } from '../../hooks/useLiveEvents';

export default function EventCard({ event, onQuickBook }) {
  const { isBookmarked, toggleBookmark } = useSavedEvents();
  const bookmarked = isBookmarked(event.id);
  const isLive = useIsEventLive(event);

  // Helper calculation for capacity percentage
  const pct = event.total ? Math.min((event.registered / event.total) * 100, 100) : 0;
  
  // Status color calculation
  const statusColor = event.status === 'full' 
    ? 'red' 
    : event.status === 'almost-full' 
      ? 'yellow' 
      : 'green';

  const leftText = event.status === 'full' 
    ? 'Fully booked' 
    : `${event.left} left`;

  const handleBookmarkClick = (e) => {
    e.preventDefault(); // Prevent navigating to event detail
    e.stopPropagation();
    toggleBookmark(event.id);
  };

  const handleBookClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickBook(event);
  };

  return (
    <article className="event-card" aria-labelledby={`event-title-${event.id}`}>
      <Link to={`/events/${event.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div className="card-image">
          <img src={event.image} alt={event.title} loading="lazy" />
          
          <div className="date-badge">
            <div className="day">{event.day}</div>
            <span className="month">{event.month}</span>
          </div>

          <span className="cat-tag">{event.category}</span>

          {isLive && (
            <span className="live-tag" role="status">Live Now</span>
          )}

          {/* Bookmark Button */}
          <button 
            onClick={handleBookmarkClick}
            aria-label={bookmarked ? "Remove from bookmarks" : "Save to bookmarks"}
            style={{
              position: 'absolute',
              bottom: 14,
              right: 14,
              background: 'rgba(10, 9, 8, 0.85)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '50%',
              width: 34,
              height: 34,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: bookmarked ? 'var(--accent)' : '#fff',
              zIndex: 3
            }}
          >
            {bookmarked ? '★' : '☆'}
          </button>
        </div>

        <div className="card-body">
          <div className="host-row">
            <span className="host-logo">{event.club.charAt(0)}</span>
            <span>{event.club}</span>
            <span className="src-tag">{event.src || (event.locationType === 'on-campus' ? 'CAMPUS' : 'EXT')}</span>
          </div>

          <h3 id={`event-title-${event.id}`}>{event.title}</h3>

          <div className="meta">📅 {event.date} · {event.time}</div>
          <div className="meta">📍 {event.venue}</div>
          {event.price && <div className="meta">💰 {event.price}</div>}

          <div className="card-foot">
            {event.registered !== undefined ? (
              <span>👥 {event.registered} registered</span>
            ) : (
              <span>🌐 External event</span>
            )}
            
            {event.status ? (
              <span style={{ color: `var(--${statusColor})`, fontWeight: 600 }}>{leftText}</span>
            ) : (
              <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Open</span>
            )}
          </div>

          {event.total && (
            <div className="progress" aria-hidden="true">
              <div 
                className={`fill ${statusColor}`} 
                style={{ width: `${pct}%` }} 
              />
            </div>
          )}

          {/* Quick Register Action Button */}
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button 
              className="btn btn-sm btn-accent-subtle"
              onClick={handleBookClick}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {event.priceAmount === 0 ? 'Free RSVP →' : 'Book Tickets →'}
            </button>

            {/* Internal Hotel Stay button — links directly to internal Hotels page */}
            {event.locationType === 'off-campus' && event.city && (
              <Link
                to={`/hotels?search=${encodeURIComponent(event.city.split(',')[0].trim())}`}
                onClick={(e) => e.stopPropagation()}
                className="hotel-card-cta"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--border-accent)',
                  background: 'var(--accent-subtle)',
                  color: 'var(--accent)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                  textDecoration: 'none',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  boxSizing: 'border-box'
                }}
              >
                🏨 Stays in {event.city.split(',')[0]} →
              </Link>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
