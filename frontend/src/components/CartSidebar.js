import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { imageUrl } from '../utils/api';
import './CartSidebar.css';

export default function CartSidebar() {
  const [open, setOpen] = useState(false);
  const { cart, updateQuantity, removeItem, totalPrice, loading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('open-cart', handler);
    return () => window.removeEventListener('open-cart', handler);
  }, []);

  const close = () => setOpen(false);
  const handleCheckout = () => { close(); navigate('/checkout'); };

  return (
    <>
      <div className={`cart-overlay${open ? ' open' : ''}`} onClick={close} />
      <aside className={`cart-drawer${open ? ' open' : ''}`} role="dialog" aria-label="Shopping cart">
        <div className="cart-header">
          <h3>Your Bag {cart?.items?.length > 0 && `(${cart.items.reduce((s, i) => s + i.quantity, 0)})`}</h3>
          <button className="cart-close" onClick={close} aria-label="Close cart">✕</button>
        </div>

        <div className="cart-items">
          {loading && <div className="spinner" />}
          {!loading && !cart?.items?.length && (
            <div className="cart-empty">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              <p>Your bag is empty</p>
              <button className="btn btn-filled btn-sm" onClick={close}>Start Shopping</button>
            </div>
          )}
          {!loading && cart?.items?.map(item => (
            <div className="cart-item" key={item._id}>
              <div className="cart-item-img">
                {item.image ? <img src={imageUrl(item.image)} alt={item.name} className="cart-item-photo" /> : item.emoji}
              </div>
              <div className="cart-item-body">
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-qty">
                  <button onClick={() => updateQuantity(item._id, item.quantity - 1)} aria-label="Decrease">−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item._id, item.quantity + 1)} aria-label="Increase">+</button>
                </div>
                <button className="cart-item-remove" onClick={() => removeItem(item._id)}>Remove</button>
              </div>
              <div className="cart-item-price">₹{(item.price * item.quantity).toLocaleString()}</div>
            </div>
          ))}
        </div>

        {cart?.items?.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Subtotal</span>
              <strong>₹{totalPrice.toLocaleString()}</strong>
            </div>
            {user ? (
              <button className="btn btn-filled cart-checkout-btn" onClick={handleCheckout}>
                Checkout
              </button>
            ) : (
              <Link to="/login" className="btn btn-filled cart-checkout-btn" style={{ justifyContent: 'center' }} onClick={close}>
                Login to Checkout
              </Link>
            )}
            <p className={`cart-note${totalPrice >= 999 ? ' free' : ''}`}>
              {totalPrice >= 999 ? '✓ Free shipping applied!' : `₹${(999 - totalPrice).toLocaleString()} more for free shipping`}
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
