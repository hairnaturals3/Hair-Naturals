import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getOrder, updateStatus } from '../utils/api';
import './OrderDetail.css';

const STATUS_OPTS = ['Pending', 'In Progress', 'Completed', 'placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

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

export default function OrderDetail() {
  const { id }    = useParams();
  const nav       = useNavigate();
  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [note,      setNote]      = useState('');
  const [saving,    setSaving]    = useState(false);
  const [toast,     setToast]     = useState(null);

  useEffect(() => {
    getOrder(id)
      .then(r => { setOrder(r.data.order); setNewStatus(r.data.order.status); })
      .catch(() => nav('/orders'))
      .finally(() => setLoading(false));
  }, [id, nav]);

  async function handleUpdateStatus() {
    if (!newStatus || newStatus === order.status) return;
    setSaving(true);
    try {
      const r = await updateStatus(id, newStatus, note.trim() || undefined);
      setOrder(r.data.order);
      setNote('');
      showToast('✅ Status updated successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  }

  function showToast(msg, type) {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  const fmt = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  if (loading) return <div className="loading-state"><span className="spin-lg" />Loading order…</div>;
  if (!order)  return <div className="loading-state">Order not found.</div>;

  const addr = order.shippingAddress || {};

  return (
    <div className="order-detail">
      {/* Toast */}
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/orders">← All Orders</Link>
        <span>/</span>
        <span>#{order._id.slice(-6).toUpperCase()}</span>
      </div>

      <div className="od-header">
        <div>
          <h1>Order #{order._id.slice(-6).toUpperCase()}</h1>
          <p className="od-date">Placed on {new Date(order.createdAt).toLocaleString('en-IN')}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="od-grid">
        {/* Left column */}
        <div className="od-left">

          {/* Customer info */}
          <div className="card">
            <h2>Customer Information</h2>
            <div className="info-rows">
              <div className="info-row">
                <span className="info-label">Name</span>
                <span className="info-value">{order.userName || addr.fullName || '—'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Email</span>
                <span className="info-value">{order.userEmail || '—'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Mobile</span>
                <span className="info-value mono">{addr.phone || order.userPhone || '—'}</span>
              </div>
            </div>
          </div>

          {/* Shipping address */}
          <div className="card">
            <h2>Shipping Address</h2>
            <div className="info-rows">
              <div className="info-row">
                <span className="info-label">Full Name</span>
                <span className="info-value">{addr.fullName || order.userName || '—'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Phone</span>
                <span className="info-value mono">{addr.phone || '—'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Address</span>
                <span className="info-value">
                  {[addr.addressLine1, addr.addressLine2].filter(Boolean).join(', ') || '—'}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">City / State</span>
                <span className="info-value">{[addr.city, addr.state].filter(Boolean).join(', ') || '—'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Pincode</span>
                <span className="info-value mono pin">{addr.pincode || '—'}</span>
              </div>
            </div>
          </div>

          {/* Order items */}
          <div className="card">
            <h2>Order Items</h2>
            <div className="items-list">
              {(order.items || []).map((item, i) => (
                <div key={i} className="order-item">
                  {item.image
                    ? <img src={item.image.startsWith('http') ? item.image : `${(process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '')}${item.image}`} alt={item.name} className="item-emoji" style={{ objectFit: 'cover', borderRadius: 8 }} />
                    : <span className="item-emoji">{item.emoji || '📦'}</span>}
                  <div className="item-info">
                    <span className="item-name">{item.name}</span>
                    <span className="item-qty">Qty: {item.quantity}</span>
                  </div>
                  <span className="item-price">{fmt(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="price-summary">
              <div className="price-row">
                <span>Items subtotal</span>
                <span>{fmt(order.itemsPrice)}</span>
              </div>
              <div className="price-row">
                <span>Shipping</span>
                <span>{order.shippingPrice === 0 ? <span className="free">Free</span> : fmt(order.shippingPrice)}</span>
              </div>
              <div className="price-row total-row">
                <span>Total</span>
                <span>{fmt(order.totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="od-right">

          {/* Update status */}
          <div className="card">
            <h2>Update Order Status</h2>
            <p className="card-subtitle">Current: <StatusBadge status={order.status} /></p>

            <div className="field-group">
              <label>New Status</label>
              <select
                value={newStatus}
                onChange={e => setNewStatus(e.target.value)}
                className="status-select"
              >
                {STATUS_OPTS.map(s => {
                  const cfg = STATUS_CONFIG[s] || { label: s };
                  return <option key={s} value={s}>{cfg.label}</option>;
                })}
              </select>
            </div>

            <div className="field-group">
              <label>Note (optional)</label>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="e.g. Dispatched via DTDC, tracking #XYZ123"
                rows={3}
                className="note-input"
              />
            </div>

            <button
              className="update-btn"
              onClick={handleUpdateStatus}
              disabled={saving || newStatus === order.status}
            >
              {saving ? <span className="spinner" /> : ''}
              {saving ? 'Updating…' : 'Update Status'}
            </button>
          </div>

          {/* Payment info */}
          <div className="card">
            <h2>Payment</h2>
            <div className="info-rows">
              <div className="info-row">
                <span className="info-label">Method</span>
                <span className="info-value">{order.paymentMethod || 'COD'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Status</span>
                <span className="info-value">
                  <span className={`pay-badge ${order.paymentStatus === 'paid' ? 'paid' : 'unpaid'}`}>
                    {order.paymentStatus || 'pending'}
                  </span>
                </span>
              </div>
              {order.deliveredAt && (
                <div className="info-row">
                  <span className="info-label">Delivered</span>
                  <span className="info-value">{new Date(order.deliveredAt).toLocaleDateString('en-IN')}</span>
                </div>
              )}
              {order.trackingId && (
                <div className="info-row">
                  <span className="info-label">Tracking</span>
                  <span className="info-value mono">{order.trackingId}</span>
                </div>
              )}
            </div>
          </div>

          {/* Status history */}
          {order.statusHistory?.length > 0 && (
            <div className="card">
              <h2>Status History</h2>
              <div className="timeline">
                {[...order.statusHistory].reverse().map((h, i) => (
                  <div key={i} className="timeline-item">
                    <div className="tl-dot" />
                    <div className="tl-body">
                      <StatusBadge status={h.status} />
                      <p className="tl-note">{h.note}</p>
                      <p className="tl-time">{new Date(h.timestamp).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
