import React, { useState, useEffect } from 'react';
import SearchBar from './SearchBar';
import { PackageSearch, AlertTriangle, RefreshCw } from 'lucide-react';

const Catalog = ({ loadProducts, renderProduct, children }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [attempt, retry] = React.useReducer(n => n + 1, 0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ sort: sortBy });
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      if (category !== 'all') params.set('category', category);
      try {
        const result = await loadProducts(params, signal);
        if (signal.aborted) return;
        setProducts(result.products || []);
        if (result.categories) setCategories(result.categories);
      } catch (err) {
        if (!signal.aborted) {
          setError(err.response?.data?.message || 'Could not connect to product catalog server.');
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, category, sortBy, attempt, loadProducts]);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 5rem', overflowWrap: 'anywhere' }}>
      {children}

      {/* Search, Filter, Sort Bar */}
      <SearchBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        category={category}
        setCategory={setCategory}
        categories={categories}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />

      {/* Resilient UI State 1: Loading */}
      {loading && (
        <div className="state-container glass-panel">
          <div className="spinner"></div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Loading Catalog...</h3>
          <p style={{ color: 'var(--text-muted)' }}>Fetching latest inventory and real-time pricing</p>
        </div>
      )}

      {/* Resilient UI State 2: Error */}
      {!loading && error && (
        <div className="state-container glass-panel">
          <AlertTriangle size={48} color="#fb7185" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', color: '#fb7185' }}>
            Catalog Error
          </h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', maxWidth: '420px' }}>
            {error}
          </p>
          <button onClick={retry} className="btn btn-secondary">
            <RefreshCw size={16} /> Try Again
          </button>
        </div>
      )}

      {/* Resilient UI State 3: Empty Results */}
      {!loading && !error && products.length === 0 && (
        <div className="state-container glass-panel">
          <PackageSearch size={54} color="var(--text-dim)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>No Products Found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            No items matched your search "{searchQuery}" or selected filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setCategory('all');
              setSortBy('newest');
            }}
            className="btn btn-primary btn-sm"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Product Grid */}
      {!loading && !error && products.length > 0 && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span role="status" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Showing <strong style={{ color: 'var(--text-main)' }}>{products.length}</strong> items
            </span>
          </div>

          <div className="product-grid">
            {products.map((product) => (
              <React.Fragment key={product._id}>{renderProduct(product)}</React.Fragment>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Catalog;
