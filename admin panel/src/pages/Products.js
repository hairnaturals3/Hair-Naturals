import React, { useEffect, useState, useCallback } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../utils/api';
import './Products.css';

const EMPTY_FORM = {
  name: '', category: 'oil', categoryLabel: '', tag: '', description: '',
  fullDescription: '', price: '', oldPrice: '', image: '', images: [], bgClass: 'product-bg-1',
  stock: '', ingredients: '', benefits: '', howToUse: '', size: '', isFeatured: false,
};

const MAX_IMAGES = 3;

const CATEGORIES = [
  { value: 'oil',   label: 'Hair Oil' },
  { value: 'serum', label: 'Serum' },
  { value: 'mask',  label: 'Hair Mask' },
  { value: 'wash',  label: 'Hair Wash' },
  { value: 'accessories', label: 'Gift Sets & Tools' },
];

const BG_CLASSES = ['product-bg-1', 'product-bg-2', 'product-bg-3', 'product-bg-4', 'product-bg-5', 'product-bg-6'];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    getProducts()
      .then(r => setProducts(r.data.products))
      .catch(err => console.error('Failed to load products:', err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name || '',
      category: p.category || 'oil',
      categoryLabel: p.categoryLabel || '',
      tag: p.tag || '',
      description: p.description || '',
      fullDescription: p.fullDescription || '',
      price: p.price ?? '',
      oldPrice: p.oldPrice ?? '',
      image: p.image || '',
      images: Array.isArray(p.images) ? p.images : [],
      bgClass: p.bgClass || 'product-bg-1',
      stock: p.stock ?? '',
      ingredients: (p.ingredients || []).join(', '),
      benefits: (p.benefits || []).join(', '),
      howToUse: p.howToUse || '',
      size: p.size || '',
      isFeatured: !!p.isFeatured,
    });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setEditingId(null); };

  const handleChange = (key, value) => setForm(f => ({ ...f, [key]: value }));

  // Converts selected files to base64 data URIs in the browser and stores
  // them directly on the product record (form.images), so they persist in
  // PostgreSQL/Neon as part of the product's JSONB row — no disk file to
  // lose on restart, refresh, or redeploy.
  const handleImagesSelect = (fileList) => {
    setFormError('');
    const files = Array.from(fileList || []).slice(0, MAX_IMAGES - (form.images?.length || 0));
    if (files.length === 0) return;

    const oversize = files.find(f => f.size > 6 * 1024 * 1024);
    if (oversize) {
      setFormError(`"${oversize.name}" is larger than 6MB. Please choose a smaller image.`);
      return;
    }

    setUploading(true);
    Promise.all(files.map(file => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error(`Failed to read "${file.name}"`));
      reader.readAsDataURL(file);
    })))
      .then(dataUris => {
        setForm(f => ({ ...f, images: [...(f.images || []), ...dataUris].slice(0, MAX_IMAGES) }));
      })
      .catch(err => setFormError(err.message || 'Image upload failed. Please try again.'))
      .finally(() => setUploading(false));
  };

  const removeImageAt = (index) => {
    setForm(f => ({ ...f, images: (f.images || []).filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim() || !form.price || !form.stock) {
      setFormError('Name, price, and stock are required.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category,
      categoryLabel: form.categoryLabel.trim() || CATEGORIES.find(c => c.value === form.category)?.label || form.category,
      tag: form.tag.trim() || null,
      description: form.description.trim(),
      fullDescription: form.fullDescription.trim() || form.description.trim(),
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
      image: form.image || null,
      images: form.images || [],
      bgClass: form.bgClass,
      stock: Number(form.stock),
      ingredients: form.ingredients.split(',').map(s => s.trim()).filter(Boolean),
      benefits: form.benefits.split(',').map(s => s.trim()).filter(Boolean),
      howToUse: form.howToUse.trim(),
      size: form.size.trim(),
      isFeatured: !!form.isFeatured,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      closeModal();
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save product. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(p._id);
      setProducts(prev => prev.filter(x => x._id !== p._id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const fmt = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  const resolveImageSrc = (src) => {
    if (!src) return '';
    if (src.startsWith('data:') || src.startsWith('http')) return src;
    return `${(process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '')}${src}`;
  };

  const visible = products
    .filter(p => catFilter === 'all' || p.category === catFilter)
    .filter(p => !search.trim() || p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="products-page">
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>{products.length} product{products.length !== 1 ? 's' : ''} in catalog</p>
        </div>
        <button className="refresh-btn" onClick={load} disabled={loading}>
          {loading ? '⟳ Refreshing…' : '⟳ Refresh'}
        </button>
      </div>

      <div className="filters-bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search products…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button className="clear-search" onClick={() => setSearch('')}>×</button>}
        </div>

        <select className="select-ctrl" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>

        <button className="add-product-btn" onClick={openCreate}>+ Add Product</button>
      </div>

      {loading ? (
        <div className="loading-state"><span className="spin-lg" />Loading products…</div>
      ) : visible.length === 0 ? (
        <div className="empty-products">
          <div className="e-icon">🧴</div>
          <p>{products.length === 0 ? 'No products yet. Add your first product!' : 'No products match your search.'}</p>
        </div>
      ) : (
        <div className="product-grid-admin">
          {visible.map(p => (
            <div className="product-admin-card" key={p._id}>
              <div className={`pa-image ${p.bgClass || 'product-bg-1'}`}>
                {p.tag && <span className="pa-tag">{p.tag}</span>}
                {p.isFeatured && <span className="pa-featured">★ Featured</span>}
                {(p.images && p.images[0]) || p.image
                  ? <img src={resolveImageSrc((p.images && p.images[0]) || p.image)} alt={p.name} className="pa-img-thumb" />
                  : <span>{p.emoji || '🧴'}</span>}
              </div>
              <div className="pa-body">
                <span className="pa-category">{p.categoryLabel || p.category}</span>
                <span className="pa-name">{p.name}</span>
                <div className="pa-meta">
                  <span className="pa-price">
                    {fmt(p.price)}
                    {p.oldPrice && <span className="pa-old-price">{fmt(p.oldPrice)}</span>}
                  </span>
                  <span className={`pa-stock${p.stock === 0 ? ' out' : p.stock <= 10 ? ' low' : ''}`}>
                    {p.stock === 0 ? 'Out of stock' : `${p.stock} in stock`}
                  </span>
                </div>
              </div>
              <div className="pa-actions">
                <button className="pa-edit" onClick={() => openEdit(p)}>Edit</button>
                <button className="pa-delete" onClick={() => handleDelete(p)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>

            <form className="modal-form" onSubmit={handleSubmit}>
              {formError && <div className="error-banner">{formError}</div>}

              <div className="f-group">
                <label>Product Name *</label>
                <input value={form.name} onChange={e => handleChange('name', e.target.value)} required autoFocus />
              </div>

              <div className="form-row-2">
                <div className="f-group">
                  <label>Category *</label>
                  <select value={form.category} onChange={e => handleChange('category', e.target.value)}>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div className="f-group">
                  <label>Category Label</label>
                  <input value={form.categoryLabel} onChange={e => handleChange('categoryLabel', e.target.value)} placeholder="e.g. Hair Oil" />
                </div>
              </div>

              <div className="form-row-3">
                <div className="f-group">
                  <label>Price (₹) *</label>
                  <input type="number" min="0" value={form.price} onChange={e => handleChange('price', e.target.value)} required />
                </div>
                <div className="f-group">
                  <label>Old Price (₹)</label>
                  <input type="number" min="0" value={form.oldPrice} onChange={e => handleChange('oldPrice', e.target.value)} placeholder="Optional" />
                </div>
                <div className="f-group">
                  <label>Stock *</label>
                  <input type="number" min="0" value={form.stock} onChange={e => handleChange('stock', e.target.value)} required />
                </div>
              </div>

              <div className="form-row-3">
                <div className="f-group f-group-gallery">
                  <label>Product Photos ({(form.images || []).length}/{MAX_IMAGES})</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    multiple
                    disabled={(form.images || []).length >= MAX_IMAGES}
                    onChange={e => { handleImagesSelect(e.target.files); e.target.value = ''; }}
                  />
                  <p className="field-hint">Stored permanently with the product in the database — up to {MAX_IMAGES} photos.</p>
                  {uploading && <span className="upload-hint">Processing…</span>}
                  {(form.images || []).length > 0 && (
                    <div className="image-gallery-preview">
                      {form.images.map((src, i) => (
                        <div className="image-preview" key={i}>
                          <img src={resolveImageSrc(src)} alt={`Preview ${i + 1}`} />
                          <button type="button" className="remove-image" onClick={() => removeImageAt(i)}>Remove</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="f-group">
                  <label>Card Background</label>
                  <select value={form.bgClass} onChange={e => handleChange('bgClass', e.target.value)}>
                    {BG_CLASSES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="f-group">
                  <label>Size</label>
                  <input value={form.size} onChange={e => handleChange('size', e.target.value)} placeholder="e.g. 60ml" />
                </div>
              </div>

              <div className="f-group">
                <label>Badge Tag</label>
                <input value={form.tag} onChange={e => handleChange('tag', e.target.value)} placeholder="e.g. Bestseller, New (optional)" />
              </div>

              <div className="f-group">
                <label>Short Description</label>
                <textarea value={form.description} onChange={e => handleChange('description', e.target.value)} rows={2} />
              </div>

              <div className="f-group">
                <label>Full Description</label>
                <textarea value={form.fullDescription} onChange={e => handleChange('fullDescription', e.target.value)} rows={3} />
              </div>

              <div className="f-group">
                <label>Ingredients (comma-separated)</label>
                <input value={form.ingredients} onChange={e => handleChange('ingredients', e.target.value)} placeholder="Bhringraj, Brahmi, Hibiscus" />
              </div>

              <div className="f-group">
                <label>Benefits (comma-separated)</label>
                <input value={form.benefits} onChange={e => handleChange('benefits', e.target.value)} placeholder="Reduces hair fall, Strengthens roots" />
              </div>

              <div className="f-group">
                <label>How To Use</label>
                <textarea value={form.howToUse} onChange={e => handleChange('howToUse', e.target.value)} rows={2} />
              </div>

              <div className="f-checkbox">
                <input type="checkbox" id="featured" checked={form.isFeatured} onChange={e => handleChange('isFeatured', e.target.checked)} />
                <label htmlFor="featured">Mark as Featured Product</label>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn-save" disabled={saving || uploading}>
                  {saving ? <><span className="spinner" /> Saving…</> : (editingId ? 'Save Changes' : 'Add Product')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
