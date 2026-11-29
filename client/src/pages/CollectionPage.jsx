import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';
import Seo from '../components/Seo';
import { Button, EmptyState, Spinner } from '../components/ui';

const FILTERS = [
  { key: 'gender', label: 'Gender', options: ['men', 'women', 'unisex'] },
  { key: 'family', label: 'Family', options: ['Woody', 'Floral', 'Aquatic', 'Gourmand', 'Oriental'] },
  { key: 'concentration', label: 'Concentration', options: ['EDP', 'EDT', 'Extrait', 'Parfum'] },
  { key: 'inStock', label: 'Availability', options: [{ value: 'true', label: 'In stock' }] },
];

export default function CollectionPage() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [brands, setBrands] = useState([]);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [loading, setLoading] = useState(true);

  const query = useMemo(() => Object.fromEntries(params.entries()), [params]);

  useEffect(() => {
    api.get('/brands').then((r) => setBrands(r.data.brands || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/collections/${slug}`, { params: query })
      .then((r) => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug, query]);

  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (!value) next.delete(key);
    else next.set(key, value);
    next.delete('page');
    setParams(next);
  }

  function clearAll() {
    setParams({});
  }

  const chips = [...params.entries()].filter(([k]) => !['page', 'sort', 'limit'].includes(k));

  if (loading) return <Spinner />;
  if (!data) return <EmptyState title="Collection not found" />;

  return (
    <div className="pb-10">
      <Seo title={data.collection.name} description={data.collection.description} />
      {data.collection.image ? (
        <div className="relative min-h-[28vh] overflow-hidden bg-[#171412] md:min-h-[36vh]">
          <img src={data.collection.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-75" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-transparent" />
          <div className="container-pad relative flex min-h-[28vh] items-end pb-8 pt-16 text-white md:min-h-[36vh]">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                <Link to="/" className="hover:text-white">Home</Link> / {data.collection.name}
              </p>
              <h1 className="mt-3 font-display text-4xl md:text-6xl">{data.collection.name}</h1>
              {data.collection.description && (
                <p className="mt-3 max-w-xl text-white/80">{data.collection.description}</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="container-pad pt-10">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            <Link to="/">Home</Link> / {data.collection.name}
          </p>
          <h1 className="mt-3 font-display text-4xl md:text-5xl">{data.collection.name}</h1>
          {data.collection.description && <p className="mt-3 max-w-2xl text-muted">{data.collection.description}</p>}
        </div>
      )}

      <div className="container-pad">
      <div className="mt-8 flex items-center justify-between gap-3">
        <button className="border border-border px-3 py-2 text-sm md:hidden" onClick={() => setMobileFilters(true)}>
          Filters
        </button>
        <p className="text-sm text-muted">{data.total} products</p>
        <select
          className="border border-border bg-surface px-3 py-2 text-sm"
          value={params.get('sort') || 'featured'}
          onChange={(e) => setFilter('sort', e.target.value)}
        >
          <option value="featured">Featured</option>
          <option value="bestselling">Best selling</option>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </div>

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map(([k, v]) => (
            <button
              key={k}
              onClick={() => setFilter(k, '')}
              className="border border-border bg-surface px-3 py-1 text-xs"
            >
              {k}: {v} ×
            </button>
          ))}
          <button onClick={clearAll} className="text-xs text-secondary">
            Clear all
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]">
        <aside className={`space-y-6 ${mobileFilters ? 'fixed inset-0 z-50 overflow-y-auto bg-surface p-6 md:static md:p-0' : 'hidden md:block'}`}>
          {mobileFilters && (
            <div className="mb-4 flex justify-between md:hidden">
              <h3 className="font-display text-2xl">Filters</h3>
              <button onClick={() => setMobileFilters(false)}>Close</button>
            </div>
          )}
          <div>
            <h4 className="mb-2 text-xs uppercase tracking-[0.16em]">Brand</h4>
            <div className="space-y-1 text-sm">
              {brands.map((b) => (
                <label key={b._id} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="brand"
                    checked={params.get('brand') === b.slug}
                    onChange={() => setFilter('brand', b.slug)}
                  />
                  {b.name}
                </label>
              ))}
              <button className="text-xs text-secondary" onClick={() => setFilter('brand', '')}>
                Any brand
              </button>
            </div>
          </div>
          {FILTERS.map((f) => (
            <div key={f.key}>
              <h4 className="mb-2 text-xs uppercase tracking-[0.16em]">{f.label}</h4>
              <div className="space-y-1 text-sm">
                {f.options.map((o) => {
                  const value = typeof o === 'string' ? o : o.value;
                  const label = typeof o === 'string' ? o : o.label;
                  return (
                    <label key={value} className="flex items-center gap-2 capitalize">
                      <input
                        type="radio"
                        name={f.key}
                        checked={params.get(f.key) === value}
                        onChange={() => setFilter(f.key, value)}
                      />
                      {label}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
          <div>
            <h4 className="mb-2 text-xs uppercase tracking-[0.16em]">Price</h4>
            <div className="flex gap-2">
              <input
                placeholder="Min"
                className="w-full border border-border px-2 py-1 text-sm"
                defaultValue={params.get('minPrice') || ''}
                onBlur={(e) => setFilter('minPrice', e.target.value)}
              />
              <input
                placeholder="Max"
                className="w-full border border-border px-2 py-1 text-sm"
                defaultValue={params.get('maxPrice') || ''}
                onBlur={(e) => setFilter('maxPrice', e.target.value)}
              />
            </div>
          </div>
          {mobileFilters && (
            <Button className="w-full md:hidden" onClick={() => setMobileFilters(false)}>
              Show results
            </Button>
          )}
        </aside>

        <div>
          {data.products.length === 0 ? (
            <EmptyState title="No products match these filters">
              <button className="mt-3 text-secondary" onClick={clearAll}>
                Clear filters
              </button>
            </EmptyState>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
              {data.products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
          {data.pages > 1 && (
            <div className="mt-10 flex justify-center gap-2">
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={`h-9 w-9 border ${Number(params.get('page') || 1) === p ? 'bg-primary text-white' : 'border-border'}`}
                  onClick={() => setFilter('page', String(p))}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
