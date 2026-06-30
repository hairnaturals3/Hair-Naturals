import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { imageUrl } from '../utils/api';
import './Cart.css';

export default function Cart() {
  const { cart, loading, totalPrice, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;

  if (!cart?.items?.length) {
    return (
      <div className="empty-page">
        <div className="empty-icon">🛍️</div>
        <h2>Your bag is empty</h2>
        <p>Looks like you haven't added anything yet. Explore our botanical collection.</p>
        <Link to="/" className="btn btn-filled btn-lg">Start Shopping</Link>
      </div>
    );
  }

  const shipping = totalPrice >= 999 ? 0 : 99;
  const grandTotal = totalPrice + shipping;

  return (
    <div className="cart-page container">
      <h1>Shopping Bag</h1>
      <div className="cart-layout">
        <div className="cart-items-list">
          <div className="cart-items-header">
            <span>Product</span><span>Quantity</span><span>Total</span>
          </div>
          {cart.items.map(item => (
            <div className="cart-row" key={item._id}>
              <div className="cart-row-product">
                <div className="cart-row-emoji">
                  {item.image ? <img src={imageUrl(item.image)} alt={item.name} className="cart-row-photo" /> : item.emoji}
                </div>
                <div>
                  <div className="cart-row-name">{item.name}</div>
                  <div className="cart-row-price">₹{item.price.toLocaleString()} each</div>
                </div>
              </div>
              <div className="cart-row-qty">
                <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
              </div>
              <div className="cart-row-right">
                <div className="cart-row-total">₹{(item.price * item.quantity).toLocaleString()}</div>
                <button className="remove-link" onClick={() => removeItem(item._id)}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        <div className="card cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row"><span>Subtotal</span><span>₹{totalPrice.toLocaleString()}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span></div>
          <div className="summary-row total"><span>Total</span><strong>₹{grandTotal.toLocaleString()}</strong></div>
          {shipping > 0 && <p className="free-ship-note">Add ₹{(999 - totalPrice).toLocaleString()} more for free shipping</p>}

          {user ? (
            <button className="btn btn-filled" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }} onClick={() => navigate('/checkout')}>
              Proceed to Checkout
            </button>
          ) : (
            <Link to="/login" className="btn btn-filled" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}>
              Login to Checkout
            </Link>
          )}
          <Link to="/" className="continue-link">← Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
