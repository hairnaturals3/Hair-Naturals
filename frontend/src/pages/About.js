import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

export default function About() {
  return (
    <div className="home">
      <section className="about-section" id="about" style={{ paddingTop: 48 }}>
        <div className="container about-grid">
          <div className="about-visual">
            <div className="about-card-main">
              <div className="about-main-icon">🌿</div>
              <p className="about-main-text">"Born from my grandmother's recipe, perfected with modern Ayurvedic science."</p>
            </div>
            <div className="about-card-badge">
              <strong>15+</strong>
              <span>Years of Heritage</span>
            </div>
          </div>
          <div className="about-content">
            <span className="eyebrow">Our Story</span>
            <h2>A Botanical Ritual, Rooted in Chennai</h2>
            <p>Hair Return Naturals began in a small Chennai kitchen, where a family recipe for hair oil was passed down through generations. What started as a remedy for friends and family has grown into a full botanical hair care line trusted by thousands.</p>
            <p>Every formula is cold-pressed, lab-tested, and free from sulfates, parabens, and silicones — because we believe nature already has the answer.</p>
            <div className="about-pillars">
              <div className="about-pillar">
                <div className="pillar-icon">🌾</div>
                <h4>Sourced Ethically</h4>
                <p>Botanicals harvested directly from Indian farms.</p>
              </div>
              <div className="about-pillar">
                <div className="pillar-icon">🧪</div>
                <h4>Lab Tested</h4>
                <p>Every batch verified for purity and potency.</p>
              </div>
              <div className="about-pillar">
                <div className="pillar-icon">♻️</div>
                <h4>Sustainably Made</h4>
                <p>Recyclable packaging, zero animal testing.</p>
              </div>
            </div>
            <Link to="/shop" className="btn btn-gold btn-lg" style={{ marginTop: 24, display: 'inline-flex' }}>Shop Collection</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
