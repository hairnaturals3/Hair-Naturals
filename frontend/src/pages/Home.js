import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const TESTIMONIALS = [
  { name: 'Ananya R.', role: 'Verified Buyer', quote: 'My hairfall reduced within 3 weeks of using the Signature Growth Oil. Genuinely the best Ayurvedic product I have tried.', avatar: '👩🏽' },
  { name: 'Karthik S.', role: 'Verified Buyer', quote: 'The Scalp Revival Tonic completely cleared my dandruff. No more itchy scalp, and my hair feels so much healthier.', avatar: '👨🏽' },
  { name: 'Meera P.', role: 'Verified Buyer', quote: 'Switched from chemical shampoos to the Herbal Wash Duo and never looked back. Smells amazing and so gentle.', avatar: '👩🏻' },
];

export default function Home() {
  return (
    <div className="home">
      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-left">
          <p className="hero-eyebrow">100% Natural · Ayurvedic Formula</p>
          <h1 className="hero-title">Restore Your Hair, <em>Naturally.</em></h1>
          <p className="hero-sub">
            14 carefully sourced botanicals, cold-pressed and blended in Chennai to bring back the hair you remember — without harsh chemicals.
          </p>
          <div className="hero-ctas">
            <Link to="/shop" className="btn btn-gold btn-lg">Shop Collection</Link>
            <Link to="/about" className="btn btn-ghost-light btn-lg">Our Story</Link>
          </div>
          <div className="hero-trust">
            <div className="hero-trust-item"><span>🌱</span> 100% Natural</div>
            <div className="hero-trust-item"><span>🔬</span> Dermatologist Tested</div>
            <div className="hero-trust-item"><span>🐰</span> Cruelty Free</div>
          </div>
        </div>
        <div className="hero-right">
          <div className="hero-visual-wrap">
            <div className="hero-circle">
              <span className="hero-leaf" style={{ top: '10%', left: '15%' }}>🌿</span>
              <span className="hero-leaf" style={{ top: '70%', left: '20%' }}>🍃</span>
              <span className="hero-leaf" style={{ top: '20%', right: '15%' }}>🌺</span>
              <svg className="hero-bottle-svg" viewBox="0 0 100 200" xmlns="http://www.w3.org/2000/svg">
                <rect x="35" y="20" width="30" height="15" rx="3" fill="#C8963C"/>
                <rect x="30" y="35" width="40" height="150" rx="10" fill="#1B3A2D" stroke="#C8963C" strokeWidth="2"/>
                <rect x="38" y="60" width="24" height="70" rx="3" fill="#F7F0E3" opacity="0.9"/>
              </svg>
            </div>
            <div className="hero-bottle-label">
              <h3>Signature Growth Oil</h3>
              <p>Our #1 Bestseller</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="marquee-bar">
        <div className="marquee-track">
          {[...Array(2)].map((_, k) => (
            <React.Fragment key={k}>
              <span className="marquee-item"><span className="marquee-dot" />100% Natural Ingredients</span>
              <span className="marquee-item"><span className="marquee-dot" />Free Shipping Over ₹999</span>
              <span className="marquee-item"><span className="marquee-dot" />Dermatologist Tested</span>
              <span className="marquee-item"><span className="marquee-dot" />Cruelty Free & Vegan</span>
              <span className="marquee-item"><span className="marquee-dot" />Made in Chennai, India</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── TRUST STATS ── */}
      <section className="trust-section">
        <div className="container trust-grid">
          <div className="trust-item"><strong>50K+</strong><span>Happy Customers</span></div>
          <div className="trust-item"><strong>4.7★</strong><span>Average Rating</span></div>
          <div className="trust-item"><strong>14</strong><span>Botanical Ingredients</span></div>
          <div className="trust-item"><strong>0%</strong><span>Sulfates or Parabens</span></div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="testimonials-section" id="testimonials">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Customer Love</span>
            <h2>Real Stories, Real Results</h2>
          </div>
          <div className="testi-grid">
            {TESTIMONIALS.map(t => (
              <div className="testi-card" key={t.name}>
                <div className="testi-stars">★★★★★</div>
                <p className="testi-quote">{t.quote}</p>
                <div className="testi-author">
                  <div className="testi-avatar">{t.avatar}</div>
                  <div className="testi-author-info">
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BAND ── */}
      <section className="cta-band">
        <div className="container">
          <h2>Begin Your Hair Restoration Journey</h2>
          <p>Join thousands who've made the switch to natural, effective hair care.</p>
          <div className="cta-band-btns">
            <Link to="/shop" className="btn btn-gold btn-lg">Shop Now</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
