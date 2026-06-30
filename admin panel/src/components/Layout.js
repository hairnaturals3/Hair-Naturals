import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const NAV = [
  { path: '/',        label: 'Dashboard', icon: '📊', end: true },
  { path: '/orders',  label: 'Orders',    icon: '📦', end: false },
  { path: '/products',label: 'Products',  icon: '🧴', end: false },
  { path: '/categories',label: 'Categories', icon: '🗂️', end: false },
];

export default function Layout({ children }) {
  const { admin, logout } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() { logout(); nav('/login'); }

  // Close the mobile drawer whenever the route changes
  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  // Prevent body scroll when the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  return (
    <div className="app-shell">
      {/* Mobile top bar with hamburger menu */}
      <header className="mobile-topbar">
        <button
          className="hamburger-btn"
          onClick={() => setSidebarOpen(o => !o)}
          aria-label="Toggle navigation menu"
          aria-expanded={sidebarOpen}
        >
          <span /><span /><span />
        </button>
        <img src="/logo.jpeg" alt="Hair Return Naturals" className="mobile-topbar-logo" />
        <span className="mobile-topbar-title">Admin Panel</span>
      </header>

      {/* Backdrop overlay for mobile drawer */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <img src="/logo.jpeg" alt="Hair Return Naturals" className="logo-img" />
          <div className="logo-text">
            <span className="logo-main">Hair Return</span>
            <span className="logo-sub">Admin Panel</span>
          </div>
          <button
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >✕</button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="admin-chip">
            <div className="admin-avatar">{admin?.name?.[0] || 'A'}</div>
            <div className="admin-info">
              <span className="admin-name">{admin?.name || 'Admin'}</span>
              <span className="admin-email">{admin?.email}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Sign out">⏻</button>
        </div>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
}
