import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './BottomNav.css';

const ITEMS = [
  { to: '/',       end: true,  emoji: '🏠', label: 'Home' },
  { to: '/shop',    end: false, emoji: '🛍️', label: 'Shop' },
  { to: '/orders',  end: false, emoji: '📦', label: 'Orders', authOnly: true },
  { to: '/profile', end: false, emoji: '👤', label: 'Profile', authOnly: true },
];

export default function BottomNav() {
  const { user } = useAuth();

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      {ITEMS.map(item => {
        const target = item.authOnly && !user ? '/login' : item.to;
        return (
          <NavLink
            key={item.to}
            to={target}
            end={item.end}
            className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
          >
            <span className="bottom-nav-emoji">{item.emoji}</span>
            <span className="bottom-nav-label">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
