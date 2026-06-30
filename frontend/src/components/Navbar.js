import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [scrolled, setScrolled]    = useState(false);
  const [cartBounce, setCartBounce] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (totalItems > 0) {
      setCartBounce(true);
      const t = setTimeout(() => setCartBounce(false), 400);
      return () => clearTimeout(t);
    }
  }, [totalItems]);

  const handleLogout = () => { logout(); navigate('/'); };
  const openCart = () => window.dispatchEvent(new CustomEvent('open-cart'));
  const linkClass = ({ isActive }) => (isActive ? 'active' : '');

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <div className="navbar-inner container">
        <Link to="/" className="navbar-brand" aria-label="Hair Return Naturals">
          <img src="/logo.jpeg" alt="" className="navbar-logo-img" />
          <div className="navbar-brand-text">
            <span className="brand-name">Hair Return</span>
            <span className="brand-tagline">Naturals</span>
          </div>
        </Link>

        {/* Desktop top navigation — hidden on mobile, replaced by bottom nav */}
        <ul className="navbar-links">
          <li><NavLink to="/" end className={linkClass}>Home</NavLink></li>
          <li><NavLink to="/shop" className={linkClass}>Shop</NavLink></li>
          <li><NavLink to="/botanicals" className={linkClass}>Botanicals</NavLink></li>
          <li><NavLink to="/about" className={linkClass}>Our Story</NavLink></li>
          {user && <li><NavLink to="/orders" className={linkClass}>My Orders</NavLink></li>}
        </ul>

        <div className="navbar-actions">
          {user ? (
            <div className="user-menu">
              <button className="user-btn">
                {user.name.split(' ')[0]} ▾
              </button>
              <div className="user-dropdown">
                <Link to="/profile">Profile</Link>
                <Link to="/orders">My Orders</Link>
                <hr />
                <button onClick={handleLogout}>Sign Out</button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="btn btn-sm btn-outline navbar-login-link">Login</Link>
          )}
          <button
            className={`cart-btn${cartBounce ? ' bounce' : ''}`}
            onClick={openCart}
            aria-label={`Open cart${totalItems > 0 ? `, ${totalItems} items` : ''}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
          </button>
        </div>
      </div>
    </nav>
  );
}
