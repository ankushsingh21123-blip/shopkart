import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Headphones, Keyboard, LampDesk, Mouse, Speaker, Watch } from 'lucide-react';
import Catalog from '../src/components/Catalog';
import '../src/index.css';

const items = [
  ['Studio headphones', 'Audio', 2499, 4.8, Headphones, '#89dad0'],
  ['Arc mouse', 'Desk', 699, 4.4, Mouse, '#c7acf6'],
  ['Halo lamp', 'Desk', 1199, 4.9, LampDesk, '#ffd899'],
  ['Field watch', 'Wearables', 1699, 4.6, Watch, '#abaefb'],
  ['Pulse+ speaker', 'Audio', 999, 4.7, Speaker, '#f3adaf'],
  ['Type keyboard', 'Desk', 1499, 4.5, Keyboard, '#88c9f7']
].map(([name, category, price, rating, Icon, color]) =>
  ({ _id: name, name, category, price, rating, Icon, color }));
const categories = [...new Set(items.map(p => p.category))];

async function loadProducts(params) {
  const query = (params.get('search') || '').toLowerCase();
  const category = params.get('category');
  const products = items.filter(p => p.name.toLowerCase().includes(query)
    && (!category || category === p.category));
  switch (params.get('sort')) {
    case 'rating': products.sort((a, b) => b.rating - a.rating); break;
    case 'price_asc': products.sort((a, b) => a.price - b.price); break;
    case 'price_desc': products.sort((a, b) => b.price - a.price); break;
  }
  return { products, categories };
}

const money = value => '₹' + value.toLocaleString('en-IN');

function Desk() {
  const [kit, setKit] = useState([]);
  const total = kit.reduce((sum, p) => sum + p.price, 0);

  function card(product) {
    const { name, category, price, rating, Icon, color } = product;
    const selected = kit.includes(product);
    return (
      <article className="product-card glass-panel">
        <div style={{ background: color, color: '#172032', display: 'grid', placeItems: 'center', height: 145 }}>
          <Icon size={82} strokeWidth={1.35} aria-hidden="true" />
        </div>
        <div className="product-content">
          <span className="product-category">{category} · ★ {rating}</span>
          <h3 className="product-title">{name}</h3>
          <div className="product-footer">
            <strong className="product-price">{money(price)}</strong>
            <button className={'btn btn-sm ' + (selected ? 'btn-secondary' : 'btn-primary')}
              aria-label={(selected ? 'Remove ' : 'Add ') + name}
              onClick={() => setKit(selected ? kit.filter(p => p !== product) : [...kit, product])}>
              {selected ? 'Remove' : 'Add to kit'}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <Catalog loadProducts={loadProducts} renderProduct={card}>
      <header style={{ marginBottom: '1.5rem' }}>
        <strong style={{ color: 'var(--primary-light)' }}>ShopKart / Catalog demo</strong>
        <h1 style={{ margin: '.6rem 0' }}>Build your desk kit</h1>
        <p style={{ color: 'var(--text-muted)' }}>Mix and match sample gear. Refresh to start over. No checkout.</p>
      </header>
      <aside style={{ position: 'sticky', top: 0, zIndex: 3, background: 'var(--bg-primary)', padding: '1rem 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <strong role="status">Kit ({kit.length}) · {money(total)}</strong>
        <button className="btn btn-secondary btn-sm" disabled={!kit.length} onClick={() => setKit([])}>Reset kit</button>
      </aside>
    </Catalog>
  );
}

createRoot(document.getElementById('root')).render(<Desk />);
