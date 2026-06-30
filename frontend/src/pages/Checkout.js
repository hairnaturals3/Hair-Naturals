import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiCreateOrder } from '../utils/api';
import './Checkout.css';

export default function Checkout() {
  const { cart, totalPrice, clearCart, loading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 address, 2 payment, 3 review
  const [placing, setPlacing] = useState(false);
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');

  useEffect(() => {
    if (!loading && (!cart?.items || cart.items.length === 0)) {
      navigate('/cart');
    }
  }, [cart, loading, navigate]);

  const shipping = totalPrice >= 999 ? 0 : 99;
  const grandTotal = totalPrice + shipping;

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const { data } = await apiCreateOrder({ shippingAddress: address, paymentMethod });
      await clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate(`/orders/${data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place order');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;

  return (
    <div className="checkout-page container">
      <h1>Checkout</h1>

      <div className="step-indicator">
        <div className={`step${step >= 1 ? (step > 1 ? ' done' : ' active') : ''}`}>
          <span className="step-num">{step > 1 ? '✓' : '1'}</span><span>Address</span>
        </div>
        <div className={`step${step >= 2 ? (step > 2 ? ' done' : ' active') : ''}`}>
          <span className="step-num">{step > 2 ? '✓' : '2'}</span><span>Payment</span>
        </div>
        <div className={`step${step >= 3 ? ' active' : ''}`}>
          <span className="step-num">3</span><span>Review</span>
        </div>
      </div>

      <div className="checkout-layout">
        <div className="card checkout-card">
          {step === 1 && (
            <>
              <h2>Shipping Address</h2>
              <form onSubmit={handleAddressSubmit}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input value={address.fullName} onChange={e => setAddress(a => ({ ...a, fullName: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input value={address.phone} onChange={e => setAddress(a => ({ ...a, phone: e.target.value }))} required pattern="[0-9]{10}" placeholder="10-digit mobile number" />
                </div>
                <div className="form-group">
                  <label>Address Line 1</label>
                  <input value={address.addressLine1} onChange={e => setAddress(a => ({ ...a, addressLine1: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Address Line 2 (optional)</label>
                  <input value={address.addressLine2} onChange={e => setAddress(a => ({ ...a, addressLine2: e.target.value }))} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input value={address.city} onChange={e => setAddress(a => ({ ...a, city: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label>State</label>
                    <input value={address.state} onChange={e => setAddress(a => ({ ...a, state: e.target.value }))} required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Pincode</label>
                  <input value={address.pincode} onChange={e => setAddress(a => ({ ...a, pincode: e.target.value }))} required pattern="[0-9]{6}" placeholder="6-digit pincode" />
                </div>
                <button type="submit" className="btn btn-filled">Continue to Payment →</button>
              </form>
            </>
          )}

          {step === 2 && (
            <>
              <h2>Payment Method</h2>
              <div className="payment-options">
                <label className={`payment-option${paymentMethod === 'COD' ? ' selected' : ''}`}>
                  <input type="radio" name="pm" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
                  <span className="p-icon">💵</span>
                  <div><strong>Cash on Delivery</strong><p>Pay when your order arrives</p></div>
                </label>
                <label className={`payment-option${paymentMethod === 'UPI' ? ' selected' : ''}`}>
                  <input type="radio" name="pm" checked={paymentMethod === 'UPI'} onChange={() => setPaymentMethod('UPI')} />
                  <span className="p-icon">📱</span>
                  <div><strong>UPI</strong><p>Pay via Google Pay, PhonePe, Paytm</p></div>
                </label>
                <label className={`payment-option${paymentMethod === 'Card' ? ' selected' : ''}`}>
                  <input type="radio" name="pm" checked={paymentMethod === 'Card'} onChange={() => setPaymentMethod('Card')} />
                  <span className="p-icon">💳</span>
                  <div><strong>Credit / Debit Card</strong><p>Visa, Mastercard, RuPay accepted</p></div>
                </label>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-filled" onClick={() => setStep(3)}>Review Order →</button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2>Review Your Order</h2>
              <div className="review-addr">
                <h4>Shipping To</h4>
                <p>
                  <strong>{address.fullName}</strong> · {address.phone}<br />
                  {address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}<br />
                  {address.city}, {address.state} – {address.pincode}
                </p>
                <button className="edit-link" onClick={() => setStep(1)}>Edit</button>
              </div>

              <div className="review-items">
                {cart.items.map(item => (
                  <div className="review-item-row" key={item._id}>
                    <span>{item.emoji} {item.name} × {item.quantity}</span>
                    <span>₹{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                <button className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
                <button className="btn btn-filled" onClick={handlePlaceOrder} disabled={placing}>
                  {placing ? <><span className="spinner-sm" /> Placing Order…</> : `Place Order — ₹${grandTotal.toLocaleString()}`}
                </button>
              </div>
            </>
          )}
        </div>

        <div className="card checkout-summary">
          <h3>Order Summary</h3>
          <div className="summary-line"><span>Items ({cart.items.reduce((s, i) => s + i.quantity, 0)})</span><span>₹{totalPrice.toLocaleString()}</span></div>
          <div className="summary-line"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span></div>
          <hr className="summary-divider" />
          <div className="summary-line total"><span>Total</span><strong>₹{grandTotal.toLocaleString()}</strong></div>
          <div className="payment-badge">{paymentMethod === 'COD' ? '💵 Cash on Delivery' : paymentMethod === 'UPI' ? '📱 UPI Payment' : '💳 Card Payment'}</div>
        </div>
      </div>
    </div>
  );
}
