import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(err);
  }
);

// Auth
export const apiRegister = (name, email, password) => api.post('/auth/register', { name, email, password });
export const apiLogin    = (email, password)        => api.post('/auth/login', { email, password });
export const apiMe       = ()                       => api.get('/auth/me');
export const apiUpdateProfile = (payload)           => api.put('/auth/profile', payload);

// Products
export const apiGetProducts = (params) => api.get('/products', { params });
export const apiGetProduct  = (id)     => api.get(`/products/${id}`);
export const apiAddReview   = (id, payload) => api.post(`/products/${id}/reviews`, payload);

// Categories
export const apiGetCategories = () => api.get('/categories');

export const API_ORIGIN = BASE.replace(/\/api$/, '');
export const imageUrl = (img) => (img ? ((img.startsWith('http') || img.startsWith('data:')) ? img : `${API_ORIGIN}${img}`) : null);

// Cart
export const apiGetCart    = ()                       => api.get('/cart');
export const apiAddToCart  = (productId, quantity = 1) => api.post('/cart', { productId, quantity });
export const apiUpdateCartItem = (itemId, quantity)    => api.put(`/cart/${itemId}`, { quantity });
export const apiRemoveCartItem = (itemId)              => api.delete(`/cart/${itemId}`);
export const apiClearCart  = ()                        => api.delete('/cart');

// Orders
export const apiCreateOrder = (payload)  => api.post('/orders', payload);
export const apiGetMyOrders = ()         => api.get('/orders/my');
export const apiGetOrder    = (id)       => api.get(`/orders/${id}`);
export const apiCancelOrder = (id)       => api.put(`/orders/${id}/cancel`);

export default api;
