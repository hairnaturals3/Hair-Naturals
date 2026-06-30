import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiGetCart, apiAddToCart, apiUpdateCartItem, apiRemoveCartItem, apiClearCart } from '../utils/api';
import { useAuth } from './AuthContext';

const CartCtx = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(() => {
    if (!user) { setCart({ items: [] }); return; }
    setLoading(true);
    apiGetCart()
      .then(({ data }) => setCart(data.cart))
      .catch(() => setCart({ items: [] }))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  async function addItem(productId, quantity = 1) {
    const { data } = await apiAddToCart(productId, quantity);
    setCart(data.cart);
  }

  async function updateQuantity(itemId, quantity) {
    const { data } = await apiUpdateCartItem(itemId, quantity);
    setCart(data.cart);
  }

  async function removeItem(itemId) {
    const { data } = await apiRemoveCartItem(itemId);
    setCart(data.cart);
  }

  async function clearCart() {
    const { data } = await apiClearCart();
    setCart(data.cart);
  }

  const totalItems = (cart.items || []).reduce((s, i) => s + i.quantity, 0);
  const totalPrice = (cart.items || []).reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <CartCtx.Provider value={{ cart, loading, totalItems, totalPrice, addItem, updateQuantity, removeItem, clearCart, refresh }}>
      {children}
    </CartCtx.Provider>
  );
}

export const useCart = () => useContext(CartCtx);
