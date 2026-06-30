import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../utils/api';
import './Orders.css';

const STATUS_OPTS = ['All', 'placed', 'confirmed', 'processing', 'In Progress', 'shipped', 'delivered', 'Completed', 'Pending', 'cancelled'];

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
  return <span className="status-badge" style={{ color: cfg.color, background: cfg.bg }}>{cfg.label}</span>;
}

export default function Orders() {
  const [orders,  setOrders]  = useState([]);
  const [filter,  setFilter]  = useState('All');
  const [search,  setSearch]  = useState('');
  const [loading, setLoading] = useState(true);
  const [sort,    setSort]    = useState('newest');

  const load = useCallback(() => {
    setLoading(true);
    getOrders()
      .then(r => setOrders(r.data.orders))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const fmt = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  const visible = orders
    .filter(o => filter === 'All' || o.status === filter)
    .filter(o => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        o._id.toLowerCase().includes(q) ||
        (o.userName || '').toLowerCase().includes(q) ||
        (o.userEmail || '').toLowerCase().includes(q) ||
        (o.shippingAddress?.phone || '').includes(q) ||
        (o.shippingAddress?.pincode || '').includes(q)
      );
    })
    .sort((a, b) => {
      if (sort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sort === 'amount_desc') return (b.totalPrice || 0) - (a.totalPrice || 0);
      if (sort === 'amount_asc')  return (a.totalPrice || 0) - (b.totalPrice || 0);
      return 0;
    });

  return (
    <div className="orders-page">
      <div className="page-header">
        <div>
          <h1>All Orders</h1>
          <p>{orders.length} total orders</p>
        </div>
        <button className="refresh-btn" onClick={load} disabled={loading}>
          {loading ? '⟳ Refreshing…' : '⟳ Refresh'}
        </button>
      </div>

      {/* Filters bar */}
      <div className="filters-bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            placeholder="Search by name, email, phone, pincode…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="search-input"
          />
          {search && <button className="clear-search" onClick={() => setSearch('')}>×</button>}
        </div>

        <select value={sort} onChange={e => setSort(e.target.value)} className="select-ctrl">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="amount_desc">Amount ↓</option>
          <option value="amount_asc">Amount ↑</option>
        </select>
      </div>

      {/* Status tabs */}
      <div className="status-tabs">
        {STATUS_OPTS.map(s => {
          const count = s === 'All' ? orders.length : orders.filter(o => o.status === s).length;
          return (
            <button
              key={s}
              className={`tab-btn ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}
            >
              {s} {count > 0 && <span className="tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="loading-state"><span className="spin-lg" />Loading orders…</div>
      ) : (
        <div className="table-card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Address</th>
                  <th>Pincode</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 && (
                  <tr><td colSpan="10" className="empty-row">No orders match your filters.</td></tr>
                )}
                {visible.map(o => (
                  <tr key={o._id}>
                    <td className="mono">#{o._id.slice(-6).toUpperCase()}</td>
                    <td>
                      <div className="customer-cell">
                        <span className="customer-name">{o.userName || o.shippingAddress?.fullName || '—'}</span>
                        <span className="customer-email">{o.userEmail || '—'}</span>
                      </div>
                    </td>
                    <td className="mono-sm">{o.shippingAddress?.phone || o.userPhone || '—'}</td>
                    <td className="addr-cell">
                      {[o.shippingAddress?.addressLine1, o.shippingAddress?.city, o.shippingAddress?.state]
                        .filter(Boolean).join(', ') || '—'}
                    </td>
                    <td>{o.shippingAddress?.pincode || '—'}</td>
                    <td>{o.items?.length ?? 0}</td>
                    <td className="price-cell">{fmt(o.totalPrice)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="date-cell">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    <td><Link to={`/orders/${o._id}`} className="action-link">View →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {visible.length > 0 && (
            <div className="table-footer">Showing {visible.length} of {orders.length} orders</div>
          )}
        </div>
      )}
    </div>
  );
}
