import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats, getOrders } from '../utils/api';
import './Dashboard.css';

const STATUS_CONFIG = {
  placed:      { label: 'Placed',      color: '#6366f1', bg: 'rgba(99,102,241,0.12)'  },
  confirmed:   { label: 'Confirmed',   color: '#3b82f6', bg: 'rgba(59,130,246,0.12)'  },
  processing:  { label: 'Processing',  color: '#f59e0b', bg: 'rgba(245,158,11,0.12)'  },
  'In Progress':{ label: 'In Progress',color: '#f59e0b', bg: 'rgba(245,158,11,0.12)'  },
  shipped:     { label: 'Shipped',     color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)'  },
  delivered:   { label: 'Delivered',   color: '#10b981', bg: 'rgba(16,185,129,0.12)'  },
  Completed:   { label: 'Completed',   color: '#10b981', bg: 'rgba(16,185,129,0.12)'  },
  cancelled:   { label: 'Cancelled',   color: '#ef4444', bg: 'rgba(239,68,68,0.12)'   },
  Pending:     { label: 'Pending',     color: '#475569', bg: 'rgba(148,163,184,0.12)' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { label: status, color: '#475569', bg: 'rgba(148,163,184,0.12)' };
  return (
    <span className="status-badge" style={{ color: cfg.color, background: cfg.bg }}>
      {cfg.label}
    </span>
  );
}

export default function Dashboard() {
  const [stats,  setStats]  = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getStats(), getOrders()])
      .then(([s, o]) => {
        setStats(s.data.stats);
        setOrders(o.data.orders.slice(0, 8));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-state"><span className="spin-lg" />Loading dashboard…</div>;

  const fmt = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, Admin 👋</p>
        </div>
        <Link to="/orders" className="view-all-btn">View All Orders →</Link>
      </div>

      {/* Stat cards */}
      {stats && (
        <div className="stat-grid">
          <div className="stat-card accent-purple">
            <div className="stat-icon">📦</div>
            <div className="stat-body">
              <span className="stat-value">{stats.totalOrders}</span>
              <span className="stat-label">Total Orders</span>
            </div>
          </div>
          <div className="stat-card accent-green">
            <div className="stat-icon">₹</div>
            <div className="stat-body">
              <span className="stat-value">{fmt(stats.totalRevenue)}</span>
              <span className="stat-label">Total Revenue</span>
            </div>
          </div>
          <div className="stat-card accent-blue">
            <div className="stat-icon">👥</div>
            <div className="stat-body">
              <span className="stat-value">{stats.totalUsers}</span>
              <span className="stat-label">Registered Users</span>
            </div>
          </div>
          <div className="stat-card accent-amber">
            <div className="stat-icon">🕐</div>
            <div className="stat-body">
              <span className="stat-value">{stats.recentOrders}</span>
              <span className="stat-label">Orders (Last 7d)</span>
            </div>
          </div>
        </div>
      )}

      {/* Recent orders table */}
      <div className="table-card">
        <div className="table-header">
          <h2>Recent Orders</h2>
          <Link to="/orders" className="link-subtle">See all</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Mobile</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr><td colSpan="8" className="empty-row">No orders yet.</td></tr>
              )}
              {orders.map(o => (
                <tr key={o._id}>
                  <td className="mono">#{o._id.slice(-6).toUpperCase()}</td>
                  <td>
                    <div className="customer-cell">
                      <span className="customer-name">{o.userName || o.shippingAddress?.fullName || '—'}</span>
                      <span className="customer-email">{o.userEmail || '—'}</span>
                    </div>
                  </td>
                  <td>{o.shippingAddress?.phone || o.userPhone || '—'}</td>
                  <td>{o.items?.length ?? 0} item{o.items?.length !== 1 ? 's' : ''}</td>
                  <td className="price-cell">{fmt(o.totalPrice)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="date-cell">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                  <td><Link to={`/orders/${o._id}`} className="action-link">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
