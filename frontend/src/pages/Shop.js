import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiGetProducts, apiGetCategories, imageUrl } from '../utils/api';
import ProductCard from '../components/ProductCard';
import './Home.css';

const CATEGORIES = [
  { value: 'all',   label: 'All Products' },
  { value: 'oil',   label: 'Hair Oils' },
  { value: 'serum', label: 'Serums' },
  { value: 'mask',  label: 'Hair Masks' },
  { value: 'wash',  label: 'Hair Wash' },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [categoryList, setCategoryList] = useState(CATEGORIES);

  const selectCategory = (value) => {
    setCategory(value);
    setSearchParams(value === 'all' ? {} : { category: value });
  };

  useEffect(() => {
    apiGetCategories()
      .then(({ data }) => {
        if (data.categories?.length) {
          setCategoryList([
            { value: 'all', label: 'All Products', image: null },
            ...data.categories.map(c => ({ value: c.value, label: c.label, image: c.image })),
          ]);
        }
      })
      .catch(() => { /* fall back to static categories */ });
  }, []);

  useEffect(() => {
    setLoading(true);
    apiGetProducts(category !== 'all' ? { category } : {})
      .then(({ data }) => setProducts(data.products))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="home shop-page">
      <section className="products-section" id="products" style={{ paddingTop: 48 }}>
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Shop the Collection</span>
            <h2>Botanicals for Every Hair Need</h2>
            <p>From restorative oils to gentle cleansers, each formula is crafted to bring your hair back to life.</p>
          </div>

          <div className="filter-bar">
            {categoryList.map(c => (
              <button
                key={c.value}
                className={`filter-btn${category === c.value ? ' active' : ''}`}
                onClick={() => selectCategory(c.value)}
              >
                {c.image && <img src={imageUrl(c.image)} alt="" className="filter-btn-img" />}
                {c.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="spinner" />
          ) : products.length === 0 ? (
            <div className="empty-page" style={{ padding: '40px 0' }}>
              <p>No products found in this category.</p>
            </div>
          ) : (
            <div className="product-grid">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
