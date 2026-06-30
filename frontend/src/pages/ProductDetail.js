import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { apiGetProduct, apiAddReview, imageUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('benefits');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setLoading(true);
    apiGetProduct(id)
      .then(({ data }) => { setProduct(data.product); setActiveImage(0); })
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const [buying, setBuying] = useState(false);

  const handleBuyNow = async () => {
    if (!user) { toast.info('Please login to continue'); navigate('/login'); return; }
    setBuying(true);
    try {
      await addItem(product._id, qty);
      navigate('/checkout');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not start checkout');
    } finally {
      setBuying(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.info('Please login to leave a review'); navigate('/login'); return; }
    setSubmittingReview(true);
    try {
      await apiAddReview(id, reviewForm);
      toast.success('Thank you for your review!');
      const { data } = await apiGetProduct(id);
      setProduct(data.product);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;
  if (!product) return (
    <div className="empty-page">
      <h2>Product not found</h2>
      <Link to="/" className="btn btn-filled">Back to Shop</Link>
    </div>
  );

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : null;

  return (
    <div className="pd-page">
      <div className="container">
        <Link to="/" className="back-btn">← Back to Shop</Link>

        <div className="pd-grid">
          <div className="pd-image-col">
            <div className={`pd-image ${product.bgClass || 'product-bg-1'}`}>
              {product.tag && <span className="pd-tag">{product.tag}</span>}
              {(product.images && product.images.length > 0)
                ? <img src={imageUrl(product.images[activeImage] || product.images[0])} alt={product.name} className="pd-photo" />
                : product.image
                  ? <img src={imageUrl(product.image)} alt={product.name} className="pd-photo" />
                  : <span className="pd-emoji">{product.emoji || '🌿'}</span>}
            </div>
            {product.images && product.images.length > 1 && (
              <div className="pd-thumbs">
                {product.images.map((img, i) => (
                  <button
                    type="button"
                    key={i}
                    className={`pd-thumb${i === activeImage ? ' active' : ''}`}
                    onClick={() => setActiveImage(i)}
                  >
                    <img src={imageUrl(img)} alt={`${product.name} ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pd-info">
            <span className="pd-category">{product.categoryLabel || product.category}</span>
            <h1 className="pd-name">{product.name}</h1>

            {product.numReviews > 0 && (
              <div className="pd-rating">★★★★★ <span>{product.rating?.toFixed(1)} ({product.numReviews} reviews)</span></div>
            )}

            <div className="pd-price-row">
              <span className="pd-price">₹{product.price?.toLocaleString()}</span>
              {product.oldPrice && <span className="pd-old-price">₹{product.oldPrice.toLocaleString()}</span>}
              {discount && <span className="pd-discount">Save {discount}%</span>}
            </div>

            {product.size && <p className="pd-size">Size: <strong>{product.size}</strong></p>}

            <p className={`pd-stock${product.stock === 0 ? ' out' : product.stock <= 10 ? ' low' : ''}`}>
              {product.stock === 0 ? 'Out of stock' : product.stock <= 10 ? `Only ${product.stock} left in stock` : 'In stock'}
            </p>

            <div className="pd-qty-row">
              <div className="qty-control">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
              <button className="btn btn-filled pd-add-btn" onClick={handleBuyNow} disabled={product.stock === 0 || buying}>
                {product.stock === 0 ? 'Sold Out' : buying ? 'Processing…' : 'Buy Now'}
              </button>
            </div>

            <div className="pd-tabs">
              {['benefits', 'ingredients', 'how to use', 'reviews'].map(t => (
                <button key={t} className={`pd-tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>
              ))}
            </div>

            <div className="pd-tab-content">
              {tab === 'benefits' && (
                <>
                  <p>{product.fullDescription || product.description}</p>
                  {product.benefits?.length > 0 && (
                    <ul className="pd-benefits">
                      {product.benefits.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  )}
                </>
              )}
              {tab === 'ingredients' && (
                <div className="pd-ingr-list">
                  {(product.ingredients || []).map((ing, i) => <span key={i} className="pd-ingr-pill">{ing}</span>)}
                  {(!product.ingredients || product.ingredients.length === 0) && <p>No ingredient details available.</p>}
                </div>
              )}
              {tab === 'how to use' && <p className="pd-howto">{product.howToUse || 'No usage instructions available.'}</p>}
              {tab === 'reviews' && (
                <div>
                  {(product.reviews || []).length === 0 && <p>No reviews yet. Be the first to review this product.</p>}
                  {(product.reviews || []).map(r => (
                    <div className="review-item" key={r._id}>
                      <div className="review-header">
                        <strong>{r.name}</strong>
                        <span>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                      </div>
                      <p>{r.comment}</p>
                    </div>
                  ))}

                  <div className="review-form">
                    <h4>Write a Review</h4>
                    <form onSubmit={handleReviewSubmit}>
                      <div className="form-group">
                        <label>Rating</label>
                        <select value={reviewForm.rating} onChange={e => setReviewForm(f => ({ ...f, rating: Number(e.target.value) }))}>
                          {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Star{n !== 1 ? 's' : ''}</option>)}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Your Review</label>
                        <textarea
                          rows={3}
                          value={reviewForm.comment}
                          onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                          placeholder="Share your experience with this product…"
                          required
                        />
                      </div>
                      <button type="submit" className="btn btn-filled btn-sm" disabled={submittingReview}>
                        {submittingReview ? 'Submitting…' : 'Submit Review'}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
