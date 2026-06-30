import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE });

// Attach admin JWT on every request
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('adminToken');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Auto-logout on 401
api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth & dashboard ──
export const adminLogin   = (email, password) => api.post('/admin/login', { email, password });
export const getStats     = ()                 => api.get('/admin/stats');

// ── Orders ──
export const getOrders    = ()                 => api.get('/admin/orders');
export const getOrder     = (id)               => api.get(`/admin/orders/${id}`);
export const updateStatus = (id, status, note) => api.put(`/admin/orders/${id}/status`, { status, note });

// ── Products (uses the shared /api/products routes, protected by admin JWT) ──
export const getProducts    = ()           => api.get('/products');
export const getProduct     = (id)         => api.get(`/products/${id}`);
export const createProduct  = (payload)    => api.post('/products', payload);
export const updateProduct  = (id, payload)=> api.put(`/products/${id}`, payload);
export const deleteProduct  = (id)         => api.delete(`/products/${id}`);

// ── Image upload ──
export const uploadImage = (file) => {
  const formData = new FormData();
  formData.append('image', file);
  return api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};

// ── Categories ──
export const getCategories    = ()           => api.get('/categories');
export const createCategory   = (payload)    => api.post('/categories', payload);
export const updateCategory   = (id, payload)=> api.put(`/categories/${id}`, payload);
export const deleteCategory   = (id)         => api.delete(`/categories/${id}`);

// ── Users ──
export const getUsers       = ()           => api.get('/users');

export default api;
