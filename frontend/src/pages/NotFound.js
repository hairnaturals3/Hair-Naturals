import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: '5rem', marginBottom: 24 }}>🌿</div>
      <h1 style={{ fontFamily: 'var(--serif)', fontSize: '2.5rem', color: 'var(--forest-dark)', marginBottom: 14 }}>
        Page Not Found
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '1.0625rem', marginBottom: 32, maxWidth: 420, margin: '0 auto 32px' }}>
        Looks like you've wandered off the botanical path. Let's get you back to the garden.
      </p>
      <Link to="/" className="btn btn-filled btn-lg">Back to Home</Link>
    </div>
  );
}
