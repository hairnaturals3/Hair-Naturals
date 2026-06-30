import React from 'react';
import './Home.css';

const INGREDIENTS = [
  { icon: '🌿', name: 'Bhringraj',   desc: 'Known as the "king of hair", stimulates follicles and reverses thinning.', origin: 'Western Ghats, India' },
  { icon: '🍃', name: 'Brahmi',      desc: 'Strengthens hair shaft and reduces breakage from the root.', origin: 'Kerala, India' },
  { icon: '🌺', name: 'Hibiscus',    desc: 'Adds natural shine and prevents premature greying.', origin: 'Tamil Nadu, India' },
  { icon: '🥥', name: 'Coconut Oil', desc: 'Deeply penetrates the hair shaft to lock in moisture.', origin: 'Kerala Coast' },
  { icon: '🌰', name: 'Amla',        desc: 'Rich in Vitamin C, boosts collagen for stronger strands.', origin: 'Northern India' },
  { icon: '🌱', name: 'Neem',        desc: 'Antibacterial properties keep the scalp healthy and dandruff-free.', origin: 'Subcontinent Wide' },
  { icon: '🪻', name: 'Shikakai',    desc: 'A gentle natural cleanser that preserves scalp pH balance.', origin: 'South India' },
  { icon: '🌼', name: 'Curry Leaf',  desc: 'Nourishes melanocytes to slow premature greying.', origin: 'Coastal Karnataka' },
];

export default function Botanicals() {
  return (
    <div className="home">
      <section className="ingredients-section" id="ingredients" style={{ paddingTop: 48 }}>
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">The Botanicals</span>
            <h2>14 Powerful Ingredients, One Ritual</h2>
            <p>Every formula draws from a curated library of Ayurvedic botanicals, each chosen for its proven benefit.</p>
          </div>
          <div className="ingr-grid">
            {INGREDIENTS.map(ing => (
              <div className="ingr-card" key={ing.name}>
                <div className="ingr-icon">{ing.icon}</div>
                <h4 className="ingr-name">{ing.name}</h4>
                <p className="ingr-desc">{ing.desc}</p>
                <span className="ingr-origin">{ing.origin}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
