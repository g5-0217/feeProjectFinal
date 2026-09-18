

import React from 'react';

export default function ClubCard({ club, sourceLabel }) {
  return (
    <article className="club-card">
      <div className="club-image">
        <img src={club.image} alt={club.name} loading="lazy" />
        <span className="club-cat">{club.category}</span>
        <span className="club-src">{sourceLabel || club.src || 'CLUB'}</span>
      </div>

      <div className="club-body">
        <h3>{club.name}</h3>
        <p className="club-desc">{club.desc}</p>
        
        <div className="club-foot">
          <span>👥 {club.members} active members</span>
          <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Explore →</span>
        </div>
      </div>
    </article>
  );
}
