import React, { useEffect, useState, useCallback } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory, uploadImage } from '../utils/api';
import './Products.css';

const API_ORIGIN = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '');
const imgSrc = (img) => (img ? (img.startsWith('http') ? img : `${API_ORIGIN}${img}`) : null);

const EMPTY_FORM = { value: '', label: '', image: '' };

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    getCategories()
      .then(r => setCategories(r.data.categories))
      .catch(err => console.error('Failed to load categories:', err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditingId(null); setForm(EMPTY_FORM); setFormError(''); setModalOpen(true); };
  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({ value: c.value || '', label: c.label || '', image: c.image || '' });
    setFormError('');
    setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditingId(null); };
  const handleChange = (key, value) => setForm(f => ({ ...f, [key]: value }));

  const handleImageSelect = async (file) => {
    if (!file) return;
    setFormError('');
    setUploading(true);
    try {
      const { data } = await uploadImage(file);
      handleChange('image', data.url);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Image upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.value.trim() || !form.label.trim()) {
      setFormError('Value and label are required.');
      return;
    }
    const payload = { value: form.value.trim().toLowerCase(), label: form.label.trim(), image: form.image || null };
    setSaving(true);
    try {
      if (editingId) await updateCategory(editingId, payload);
      else await createCategory(payload);
      closeModal();
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save category. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete category "${c.label}"? This cannot be undone.`)) return;
    try {
      await deleteCategory(c._id);
      setCategories(prev => prev.filter(x => x._id !== c._id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete category.');
    }
  };

  return (
    <div className="products-page">
      <div className="page-header">
        <div>
          <h1>Categories</h1>
          <p>{categories.length} categor{categories.length === 1 ? 'y' : 'ies'}</p>
        </div>
        <button className="add-product-btn" onClick={openCreate}>+ Add Category</button>
      </div>

      {loading ? (
        <div className="loading-state"><span className="spin-lg" />Loading categories…</div>
      ) : categories.length === 0 ? (
        <div className="empty-products">
          <div className="e-icon">🗂️</div>
          <p>No categories yet. Add your first category!</p>
        </div>
      ) : (
        <div className="product-grid-admin">
          {categories.map(c => (
            <div className="product-admin-card" key={c._id}>
              <div className="pa-image product-bg-1">
                {c.image
                  ? <img src={imgSrc(c.image)} alt={c.label} className="pa-img-thumb" />
                  : <span>🗂️</span>}
              </div>
              <div className="pa-body">
                <span className="pa-category">{c.value}</span>
                <span className="pa-name">{c.label}</span>
              </div>
              <div className="pa-actions">
                <button className="pa-edit" onClick={() => openEdit(c)}>Edit</button>
                <button className="pa-delete" onClick={() => handleDelete(c)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Category' : 'Add New Category'}</h2>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <form className="modal-form" onSubmit={handleSubmit}>
              {formError && <div className="error-banner">{formError}</div>}

              <div className="f-group">
                <label>Category Value (slug) *</label>
                <input value={form.value} onChange={e => handleChange('value', e.target.value)} placeholder="e.g. oil" required />
              </div>
              <div className="f-group">
                <label>Display Label *</label>
                <input value={form.label} onChange={e => handleChange('label', e.target.value)} placeholder="e.g. Hair Oils" required />
              </div>
              <div className="f-group">
                <label>Category Image</label>
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={e => handleImageSelect(e.target.files[0])} />
                {uploading && <span className="upload-hint">Uploading…</span>}
                {form.image && (
                  <div className="image-preview">
                    <img src={imgSrc(form.image)} alt="Preview" />
                    <button type="button" className="remove-image" onClick={() => handleChange('image', '')}>Remove</button>
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn-save" disabled={saving || uploading}>
                  {saving ? <><span className="spinner" /> Saving…</> : (editingId ? 'Save Changes' : 'Add Category')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
