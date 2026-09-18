

import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { offCampusEvents } from '../data/eventsData';
import EventCard from '../components/events/EventCard';
import SearchBar from '../components/common/SearchBar';
import TicketBookingModal from '../components/events/TicketBookingModal';
import { useDebounce } from '../hooks/useDebounce';

const OFF_CATEGORIES = [
  'all', 'Music', 'Festival', 'Technology', 'Business',
  'Environment', 'Exhibition', 'Sports', 'Food', 'Lifestyle', 'Entertainment', 'Art & Culture', 'Education'
];

export default function OffCampusPage() {
  const [selectedCat, setSelectedCat] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);

  // Booking Modal State
  const [activeBookingEvent, setActiveBookingEvent] = useState(null);

  // Filter off-campus events using useMemo
  const filteredEvents = useMemo(() => {
    return offCampusEvents.filter(e => {
      const matchCat = selectedCat === 'all' || e.category === selectedCat;
      const q = debouncedSearch.toLowerCase().trim();
      const matchSearch = !q || 
        e.title.toLowerCase().includes(q) || 
        e.venue.toLowerCase().includes(q) || 
        e.club.toLowerCase().includes(q);

      return matchCat && matchSearch;
    });
  }, [selectedCat, debouncedSearch]);

  return (
    <div>
      {/* PAGE HEADER */}
      <header className="page-head">
        <div className="eyebrow">02 — Off Campus</div>
        <h1>Everything <em>outside.</em></h1>
        <p>Concerts, summits, comedy nights, marathons and expos happening across Chandigarh, Delhi, Bengaluru and beyond.</p>
      </header>

      {/* SECTION 1: EVENTS BEYOND THE GATES */}
      <section className="section" aria-label="Off-Campus Events">
        <div className="section-title">
          <span className="idx">01 / Events</span>
          <h2>Beyond the gates</h2>
          <span className="count" id="offCount">{filteredEvents.length} events</span>
        </div>

        {/* Debounced Search Bar */}
        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
          placeholder="🔍 Search off-campus events by name, venue, city, or organizer..."
        />

        {/* Category Filters */}
        <div className="filters" role="tablist" aria-label="Off-Campus Categories">
          {OFF_CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`chip ${selectedCat === cat ? 'active' : ''}`}
              onClick={() => setSelectedCat(cat)}
              role="tab"
              aria-selected={selectedCat === cat}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>

        {/* Events Grid */}
        {filteredEvents.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: 'var(--muted)',
            border: '1px dashed var(--border)',
            borderRadius: 12,
            background: 'var(--card)'
          }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🏙️</div>
            <h3>No off-campus events match your query</h3>
            <p style={{ fontSize: 13, marginTop: 4 }}>Try clearing your search query or selecting another category.</p>
            <button 
              className="btn btn-sm btn-outline" 
              onClick={() => { setSelectedCat('all'); setSearchInput(''); }}
              style={{ marginTop: 14 }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="events-grid">
            {filteredEvents.map(event => (
              <EventCard
                key={event.id}
                event={event}
                onQuickBook={(ev) => setActiveBookingEvent(ev)}
              />
            ))}
          </div>
        )}
      </section>

      {/* SECTION 2: OFF-CAMPUS COMMUNITIES (Empty State) */}
      <section className="section" aria-label="Off-Campus Communities">
        <div className="section-title">
          <span className="idx">02 / Clubs</span>
          <h2>Off-campus communities</h2>
          <span className="count">0 clubs</span>
        </div>

        <div className="empty">
          <div className="icon">🏙️</div>
          <h3>No off-campus clubs yet</h3>
          <p>Every club on NEXUS right now lives on campus. Check back later — or explore the ones already here.</p>
          <Link to="/on-campus" className="btn btn-primary" style={{ display: 'inline-flex' }}>
            View on-campus clubs →
          </Link>
        </div>
      </section>

      {/* Controlled Ticket Booking Modal */}
      {activeBookingEvent && (
        <TicketBookingModal
          event={activeBookingEvent}
          isOpen={Boolean(activeBookingEvent)}
          onClose={() => setActiveBookingEvent(null)}
        />
      )}
    </div>
  );
}
