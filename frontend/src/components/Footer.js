import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner container">
        <div className="footer-brand">
          <img src="/logo.jpeg" alt="Hair Return Naturals" className="footer-logo-img" />
          <span className="footer-brand-name">Hair Return Naturals</span>
          <p>Born from a grandmother's recipe, perfected by science. Premium botanical hair care made with love in Chennai.</p>
          <div className="footer-certs">
            <span>Cruelty Free</span>
            <span>PETA Certified</span>
            <span>Ayush Approved</span>
          </div>
        </div>

        <div className="footer-col">
          <h4>Shop</h4>
          <Link to="/shop">All Products</Link>
          <Link to="/shop?category=oil">Hair Oils</Link>
          <Link to="/shop?category=serum">Serums</Link>
          <Link to="/shop?category=mask">Hair Masks</Link>
        </div>

        <div className="footer-col">
          <h4>Account</h4>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/profile">Profile</Link>
        </div>

        <div className="footer-col">
          <h4>Company</h4>
          <Link to="/about">Our Story</Link>
          <Link to="/botanicals">Botanicals</Link>
          <a href="mailto:hello@hairreturnnaturals.in">Contact Us</a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 Hair Return Naturals. Made with ♥ in Chennai, India.</p>
        <div className="footer-bottom-links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
          <a href="#shipping">Shipping Policy</a>
        </div>
      </div>
    </footer>
  );
}
