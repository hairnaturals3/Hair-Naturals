import React from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { imageUrl } from '../utils/api';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();

  const handleAdd = async (e) => {
    e.stopPropagation();
    if (!user) { toast.info('Please login to add items to cart'); navigate('/login'); return; }
    try {
      await addItem(product._id, 1);
      toast.success(`${product.name} added to bag`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add to cart');
    }
  };

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : null;

  return (
    <div className="product-card" onClick={() => navigate(`/product/${product._id}`)}>
      <div className={`product-img ${product.bgClass || 'product-bg-1'}`}>
        {product.tag && <span className="product-tag">{product.tag}</span>}
        {discount && <span className="product-discount">-{discount}%</span>}
        {(product.images && product.images[0]) || product.image
          ? <img src={imageUrl((product.images && product.images[0]) || product.image)} alt={product.name} className="product-photo" />
          : <span className="product-emoji">{product.emoji || '🌿'}</span>}
      </div>
      <div className="product-info">
        <span className="product-category">{product.categoryLabel || product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">{product.description}</p>
        {product.numReviews > 0 && (
          <div className="product-rating">
            ★★★★★ <span>{product.rating?.toFixed(1)} ({product.numReviews})</span>
          </div>
        )}
        <div className="product-footer">
          <div className="product-price">
            <span className="price">₹{product.price?.toLocaleString()}</span>
            {product.oldPrice && <span className="old-price">₹{product.oldPrice.toLocaleString()}</span>}
          </div>
          <button className="add-btn" onClick={handleAdd} disabled={product.stock === 0}>
            {product.stock === 0 ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
