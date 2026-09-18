

import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getEventById, allEvents } from '../data/eventsData';
import TicketBookingModal from '../components/events/TicketBookingModal';
import HotelBookingModal from '../components/hotels/HotelBookingModal';
import { useSavedEvents } from '../context/SavedEventsContext';
import useData from '../hooks/useData';
import { useIsEventLive } from '../hooks/useLiveEvents';

export default function EventDetailPage() {
  const { id } = useParams();
  const event = getEventById(id);
  const isLive = useIsEventLive(event);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedHotelForBooking, setSelectedHotelForBooking] = useState(null);
  const { isBookmarked, toggleBookmark } = useSavedEvents();

  // Fetch internal hotel catalog for nearby accommodations
  const { data: allHotels, loading: hotelsLoading } = useData('/data/hotels.json');

  // Filter nearby hotels based on event location or city
  const nearbyHotels = useMemo(() => {
    if (!allHotels || allHotels.length === 0) return [];
    
    // If event has an explicit city (off-campus)
    if (event?.city) {
      const cityName = event.city.split(',')[0].trim().toLowerCase();
      const cityMatches = allHotels.filter(h => 
        h.location.toLowerCase().includes(cityName) ||
        cityName.includes(h.location.toLowerCase())
      );
      if (cityMatches.length > 0) return cityMatches.slice(0, 3);
    }

    // Default for on-campus or if no city match: show top-rated Chandigarh / North India partner stays
    return allHotels
      .filter(h => h.location.toLowerCase().includes('chandigarh') || h.rating >= 4.6)
      .slice(0, 3);
  }, [allHotels, event]);

  if (!event) {
    return (
      <div className="lab-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 36, color: '#fff', marginBottom: 12 }}>
          Event Not Found
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 24 }}>
          The event you are looking for (ID: <code>{id}</code>) could not be located in our registry.
        </p>
        <Link to="/on-campus" className="btn btn-primary">
          Browse All Events →
        </Link>
      </div>
    );
  }

  const bookmarked = isBookmarked(event.id);
  const relatedEvents = allEvents
    .filter(e => e.id !== event.id && (e.category === event.category || e.locationType === event.locationType))
    .slice(0, 3);

  const eventCity = event.city ? event.city.split(',')[0].trim() : 'Chandigarh';

  return (
    <div id="main-content">
      {/* BREADCRUMB */}
      <div style={{
        maxWidth: 1400,
        margin: '0 auto',
        padding: '24px 60px 0',
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: 1
      }}>
        <Link to="/" style={{ color: 'var(--muted)' }}>Home</Link>
        <span style={{ margin: '0 8px' }}>/</span>
        <Link to={event.locationType === 'on-campus' ? '/on-campus' : '/off-campus'} style={{ color: 'var(--muted)' }}>
          {event.locationType === 'on-campus' ? 'On Campus' : 'Off Campus'}
        </Link>
        <span style={{ margin: '0 8px' }}>/</span>
        <span style={{ color: 'var(--accent)' }}>{event.title}</span>
      </div>

      {/* EVENT HERO BANNER */}
      <header className="page-head" style={{ paddingBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 20 }}>
          <span className="eyebrow" style={{ marginBottom: 0 }}>
            {event.category}
          </span>
          {isLive && <span className="badge badge-live">Live Now</span>}
          <span className="src-tag">{event.src || (event.locationType === 'on-campus' ? 'CAMPUS' : 'EXTERNAL')}</span>
        </div>

        <h1>{event.title}</h1>
        <p style={{ fontSize: 17, maxWidth: 800, marginTop: 16 }}>{event.description}</p>
      </header>

      {/* MAIN CONTENT GRID */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 32,
          alignItems: 'start'
        }}>
          {/* Left Column: Media & Full Specs */}
          <div>
            <div style={{
              position: 'relative',
              height: 420,
              borderRadius: 16,
              overflow: 'hidden',
              marginBottom: 32,
              border: '1px solid var(--border)'
            }}>
              <img src={event.image} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div className="date-badge" style={{ top: 20, left: 20 }}>
                <div className="day" style={{ fontSize: 24 }}>{event.day}</div>
                <span className="month">{event.month}</span>
              </div>
            </div>

            {/* Event Overview Section */}
            <div style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 32,
              marginBottom: 32
            }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, color: '#fff', marginBottom: 16 }}>
                About this Experience
              </h3>
              <p style={{ color: 'var(--text)', fontSize: 15, lineHeight: 1.7, marginBottom: 20 }}>
                {event.description}
              </p>
              <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>
                Organized and hosted by <strong>{event.club}</strong>. Attendees must follow campus & venue guidelines. 
                Badges and e-tickets will be issued immediately upon reservation and stored in your local browser schedule.
              </p>
            </div>

            {/* INTEGRATED HOTEL & STAYS RECOMMENDATION SECTION */}
            <div style={{
              background: 'var(--card)',
              border: '1px solid var(--border-accent)',
              borderRadius: 16,
              padding: 32,
              marginBottom: 32
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <span className="eyebrow" style={{ marginBottom: 6 }}>NEXUS STAYS INTEGRATION</span>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: '#fff' }}>
                    Accommodations in {eventCity}
                  </h3>
                </div>
                <Link 
                  to={`/hotels?search=${encodeURIComponent(eventCity)}`}
                  className="btn btn-sm btn-outline"
                >
                  View All Stays in {eventCity} →
                </Link>
              </div>

              <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 24 }}>
                Attending from out of town? Book verified partner hotels directly through NEXUS Stays with zero third-party markups.
              </p>

              {hotelsLoading ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--muted)' }}>
                  Loading partner accommodations...
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
                  {nearbyHotels.map(h => (
                    <div 
                      key={h.id}
                      style={{
                        background: 'var(--card-2)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                    >
                      <div style={{ position: 'relative', height: 130 }}>
                        <img 
                          src={h.image} 
                          alt={h.name} 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                        />
                        <span style={{
                          position: 'absolute',
                          top: 8,
                          left: 8,
                          background: 'rgba(10,9,8,0.8)',
                          fontSize: 10,
                          padding: '3px 8px',
                          borderRadius: 4,
                          color: 'var(--accent)',
                          fontWeight: 700
                        }}>
                          ★ {h.rating} · {h.type}
                        </span>
                      </div>
                      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                        <h4 style={{ color: '#fff', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                          {h.name}
                        </h4>
                        <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 12 }}>
                          📍 {h.location}
                        </div>
                        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--accent)' }}>
                              ₹{h.price.toLocaleString()}
                            </span>
                            <span style={{ fontSize: 10, color: 'var(--muted)' }}>/nt</span>
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <Link 
                              to={`/hotels/${h.id}`}
                              className="btn btn-sm btn-outline"
                              style={{ padding: '4px 8px', fontSize: 11 }}
                            >
                              Info
                            </Link>
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              style={{ padding: '4px 10px', fontSize: 11 }}
                              onClick={() => setSelectedHotelForBooking(h)}
                            >
                              Book
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Booking & Ticket Card (Product Card UI Mini Project) */}
          <aside style={{ position: 'sticky', top: 90 }}>
            <div style={{
              background: 'var(--card)',
              border: '1px solid var(--border-accent)',
              borderRadius: 16,
              padding: 28,
              boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span className="badge badge-accent">Registration Pass</span>
                <button
                  type="button"
                  onClick={() => toggleBookmark(event.id)}
                  style={{
                    background: 'var(--card-2)',
                    border: '1px solid var(--border)',
                    borderRadius: '50%',
                    width: 36,
                    height: 36,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: bookmarked ? 'var(--accent)' : 'var(--muted)',
                    fontSize: 16,
                    cursor: 'pointer'
                  }}
                  title={bookmarked ? "Remove bookmark" : "Save bookmark"}
                >
                  {bookmarked ? '★' : '☆'}
                </button>
              </div>

              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 38, color: '#fff', marginBottom: 6 }}>
                {event.priceAmount === 0 ? 'FREE' : `₹${event.priceAmount}`}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 20, fontFamily: 'var(--font-mono)' }}>
                {event.price || "Free entry for students with ID"}
              </div>

              {/* Event Metadata List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 16, marginBottom: 24, fontSize: 13, color: 'var(--muted)' }}>
                <div>📅 <strong>Date:</strong> {event.date}</div>
                <div>⏰ <strong>Time:</strong> {event.time}</div>
                <div>📍 <strong>Venue:</strong> {event.venue}</div>
                <div>👥 <strong>Host:</strong> {event.club}</div>
                {event.total && (
                  <div>
                    📊 <strong>Availability:</strong> {event.left} / {event.total} spots remaining
                  </div>
                )}
              </div>

              {/* Booking CTA Button */}
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setBookingOpen(true)}
                style={{ width: '100%', padding: '16px', fontSize: 13 }}
              >
                {event.priceAmount === 0 ? 'Reserve Free Spot ↗' : 'Book Tickets Now ↗'}
              </button>

              {/* Stays shortcut */}
              {event.locationType === 'off-campus' && event.city && (
                <Link
                  to={`/hotels?search=${encodeURIComponent(eventCity)}`}
                  className="btn btn-outline"
                  style={{ width: '100%', marginTop: 12, padding: '12px', fontSize: 12, justifyContent: 'center' }}
                >
                  🏨 Find Nearby Stays in {eventCity}
                </Link>
              )}
            </div>
          </aside>
        </div>

        {/* Related Events Carousel / List */}
        <div style={{ marginTop: 60, borderTop: '1px solid var(--border)', paddingTop: 40 }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: '#fff', marginBottom: 24 }}>
            You might also like
          </h3>
          <div className="events-grid">
            {relatedEvents.map(re => (
              <div key={re.id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: 18 }}>
                <span className="badge badge-accent" style={{ marginBottom: 8 }}>{re.category}</span>
                <h4 style={{ color: '#fff', fontSize: 18, marginBottom: 8 }}>{re.title}</h4>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>📅 {re.date} · 📍 {re.venue}</div>
                <Link to={`/events/${re.id}`} className="btn btn-sm btn-outline">
                  View Event →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ticket Booking Modal */}
      <TicketBookingModal
        event={event}
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
      />

      {/* Hotel Reservation Modal (from internal recommendation) */}
      <HotelBookingModal
        hotel={selectedHotelForBooking}
        isOpen={Boolean(selectedHotelForBooking)}
        onClose={() => setSelectedHotelForBooking(null)}
      />
    </div>
  );
}
