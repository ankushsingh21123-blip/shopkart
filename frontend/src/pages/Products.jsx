import React from 'react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import Catalog from '../components/Catalog';
import { Sparkles } from 'lucide-react';

async function loadProducts(params, signal) {
  const { data } = await api.get(`/products?${params}`, { signal });
  if (!data.success) throw new Error('Catalog unavailable');
  return data;
}

export default function Products() {
  return (
    <Catalog loadProducts={loadProducts} renderProduct={p => <ProductCard product={p} />}>
      <section className="hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-glass)', border: '1px solid var(--border-subtle)', padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: '600', color: 'var(--primary-light)', marginBottom: '1rem' }}>
          <Sparkles size={14} /> Curated Tech, Audio & Lifestyle Gear
        </div>
        <h1 className="hero-title">Experience Premium Shopping</h1>
        <p className="hero-subtitle">
          Explore top-tier devices, guaranteed authentic warranties, instant digital tracking, and seamless checkout.
        </p>
      </section>
    </Catalog>
  );
}
