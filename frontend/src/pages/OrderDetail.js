import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { apiGetOrder, apiCancelOrder, imageUrl } from '../utils/api';
import './OrderDetail.css';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const load = () => {
    setLoading(true);
    apiGetOrder(id)
      .then(({ data }) => setOrder(data.order))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    setCancelling(true);
    try {
      await apiCancelOrder(id);
      toast.success('Order cancelled');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;
  if (!order) return (
    <div className="empty-page"><h2>Order not found</h2><Link to="/orders" className="btn btn-filled">Back to Orders</Link></div>
  );

  const canCancel = ['placed', 'confirmed'].includes(order.status);

  return (
    <div className="od-page container">
      <Link to="/orders" className="back-btn">← Back to Orders</Link>

      <div className="od-header">
        <div>
          <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="od-date">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <span className={`badge badge-${order.status}`}>{order.status}</span>
      </div>

      <div className="od-layout">
        <div className="od-main">
          <div className="card od-section">
            <h3>Items</h3>
            {order.items.map((item, i) => (
              <div className="od-item" key={i}>
                <div className="od-item-emoji">
                  {item.image ? <img src={imageUrl(item.image)} alt={item.name} className="od-item-photo" /> : item.emoji}
                </div>
                <div className="od-item-info">
                  <div className="od-item-name">{item.name}</div>
                  <div className="od-item-qty">Qty: {item.quantity} × ₹{item.price.toLocaleString()}</div>
                </div>
                <div className="od-item-price">₹{(item.price * item.quantity).toLocaleString()}</div>
              </div>
            ))}
          </div>

          <div className="card od-section od-addr">
            <h3>Shipping Address</h3>
            <p>
              <strong>{order.shippingAddress?.fullName}</strong> · {order.shippingAddress?.phone}<br />
              {order.shippingAddress?.addressLine1}{order.shippingAddress?.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}<br />
              {order.shippingAddress?.city}, {order.shippingAddress?.state} – {order.shippingAddress?.pincode}
            </p>
          </div>

          <div className="card od-section">
            <h3>Order Timeline</h3>
            <div className="timeline">
              {(order.statusHistory || []).slice().reverse().map((h, i) => (
                <div className={`timeline-item${i === 0 ? ' latest' : ''}`} key={i}>
                  <div className="timeline-dot" />
                  <div>
                    <div className="timeline-status">{h.status}</div>
                    <div className="timeline-note">{h.note}</div>
                    <div className="timeline-time">{new Date(h.timestamp).toLocaleString('en-IN')}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card od-summary">
          <h3>Payment Summary</h3>
          <div className="summary-row"><span>Items Total</span><span>₹{order.itemsPrice?.toLocaleString()}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{order.shippingPrice === 0 ? 'Free' : `₹${order.shippingPrice}`}</span></div>
          <div className="summary-row total"><span>Total Paid</span><strong>₹{order.totalPrice?.toLocaleString()}</strong></div>

          <div className="od-payment-info">
            <div className="od-payment-row"><span>Method</span><strong>{order.paymentMethod}</strong></div>
            <div className="od-payment-row"><span>Status</span><strong className={order.paymentStatus === 'paid' ? 'paid' : ''}>{order.paymentStatus}</strong></div>
          </div>

          {order.trackingId && (
            <div className="od-tracking">
              <p>Tracking ID</p>
              <strong>{order.trackingId}</strong>
            </div>
          )}

          {canCancel && (
            <button className="btn btn-danger" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }} onClick={handleCancel} disabled={cancelling}>
              {cancelling ? 'Cancelling…' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
