import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGetMyOrders } from '../utils/api';
import './Orders.css';

const STEPS = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGetMyOrders()
      .then(({ data }) => setOrders(data.orders))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;

  if (orders.length === 0) {
    return (
      <div className="empty-page">
        <div className="empty-icon">📦</div>
        <h2>No orders yet</h2>
        <p>When you place an order, it will show up here.</p>
        <Link to="/" className="btn btn-filled btn-lg">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="orders-page container">
      <h1>My Orders</h1>
      <div className="orders-list">
        {orders.map(order => {
          const cancelled = order.status === 'cancelled';
          const currentIdx = STEPS.indexOf(order.status);

          return (
            <div className="card order-card" key={order._id}>
              <div className="order-card-header">
                <div>
                  <div className="order-id">#{order._id.slice(-8).toUpperCase()}</div>
                  <div className="order-date">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                </div>
                <div className="order-total">₹{order.totalPrice.toLocaleString()}</div>
              </div>

              {!cancelled ? (
                <div className="order-progress">
                  {STEPS.map((s, i) => (
                    <React.Fragment key={s}>
                      <div className={`progress-step${i < currentIdx ? ' done' : i === currentIdx ? ' active' : ''}`}>
                        <div className="progress-dot" />
                        <span>{s}</span>
                      </div>
                      {i < STEPS.length - 1 && <div className={`progress-line${i < currentIdx ? ' done' : ''}`} />}
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <div style={{ margin: '12px 0' }}><span className="badge badge-cancelled">Cancelled</span></div>
              )}

              <div className="order-items-preview">
                {order.items.slice(0, 4).map((item, i) => (
                  <span className="order-item-pill" key={i}>{item.emoji} {item.name} ×{item.quantity}</span>
                ))}
                {order.items.length > 4 && <span className="order-item-pill muted">+{order.items.length - 4} more</span>}
              </div>

              <div className="order-card-footer">
                <span className="payment-method-tag">{order.paymentMethod}</span>
                <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">View Details</Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
