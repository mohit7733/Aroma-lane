import { Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { inr } from '../../lib/api';
import { login, logout, bootstrapAuth } from '../../store/authSlice';
import { Button, Input, Spinner, Textarea } from '../../components/ui';
import WebsiteAdmin from './WebsiteAdmin';
import GuideAdmin from './GuideAdmin';

const staffRoles = ['super_admin', 'product_manager', 'order_manager', 'inventory_manager', 'support'];

const navGroups = [
  { label: 'Start', items: [['', 'Overview'], ['guide', 'Guide book']] },
  { label: 'Catalog', items: [['products', 'Products'], ['inventory', 'Stock'], ['brands', 'Brands'], ['collections', 'Collections']] },
  { label: 'Sales', items: [['orders', 'Orders'], ['customers', 'Customers'], ['coupons', 'Coupons'], ['reviews', 'Reviews']] },
  { label: 'Website', items: [['website', 'Words & menus'], ['banners', 'Banners'], ['pages', 'Pages'], ['faqs', 'FAQs']] },
  { label: 'Inbox', items: [['newsletter', 'Newsletter'], ['contacts', 'Messages']] },
  { label: 'Setup', items: [['settings', 'Shipping & payments'], ['staff', 'Staff']] },
];

const placeholderImg =
  'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&h=500&q=80';

function Thumb({ src, alt = '', className = 'h-14 w-12', emptyLabel = 'No image' }) {
  if (!src) {
    return (
      <div className={`${className} flex items-center justify-center bg-[#efe8dc] text-[10px] uppercase tracking-[0.14em] text-muted`}>
        {emptyLabel}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={`${className} object-cover bg-[#efe8dc]`}
      onError={(e) => {
        e.currentTarget.src = placeholderImg;
      }}
    />
  );
}

function Field({ label, children }) {
  return (
    <label className="block min-w-0 text-sm">
      <span className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-muted">{label}</span>
      {children}
    </label>
  );
}

function Panel({ title, subtitle, children, actions }) {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

function AdminShell() {
  const { user, status } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  if (status !== 'ready') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#171412] text-white">
        <Spinner />
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!staffRoles.includes(user.role)) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-[#f3efe8] text-text">
      <div className="grid min-h-screen md:grid-cols-[240px_1fr]">
        <aside className="flex flex-col border-r border-border bg-[#171412] p-4 text-[#f6f1ea] md:sticky md:top-0 md:max-h-screen md:p-5">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="" className="h-10 w-10 invert" />
            <div>
              <p className="font-display text-xl tracking-[0.16em]">AROMA LANE</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-secondary">{user.role.replaceAll('_', ' ')}</p>
            </div>
          </div>
          <nav className="mt-4 flex min-h-0 flex-1 gap-4 overflow-x-auto text-sm md:mt-8 md:block md:space-y-4 md:overflow-y-auto">
            {navGroups.map((group) => (
              <div key={group.label} className="shrink-0 md:shrink">
                <p className="px-3 pb-1 text-[10px] uppercase tracking-[0.18em] text-[#c6a15b]">{group.label}</p>
                {group.items.map(([path, label]) => (
                  <NavLink
                    key={path}
                    to={`/admin/${path}`}
                    end={path === ''}
                    className={({ isActive }) =>
                      `block whitespace-nowrap rounded-sm px-3 py-2 ${isActive ? 'bg-secondary text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
          <div className="mt-4 shrink-0 space-y-2 border-t border-white/10 pt-4 text-xs text-white/40">
            <p>{user.email}</p>
            <button className="text-secondary" onClick={() => dispatch(logout())}>Logout</button>
            <a className="block hover:text-white" href="/" target="_blank" rel="noreferrer">View store →</a>
          </div>
        </aside>
        <main className="overflow-x-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function AdminLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: 'admin@aromalane.com', password: 'Admin@AromaLane1' });
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    try {
      const user = await dispatch(login(form)).unwrap();
      if (!staffRoles.includes(user.role)) return setError('Not a staff account');
      navigate('/admin');
    } catch {
      setError('Login failed');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#171412] p-6 text-white">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-3 border border-white/10 bg-white/5 p-6">
        <img src="/logo.png" alt="" className="mx-auto h-14 w-14 invert" />
        <h1 className="text-center font-display text-3xl tracking-[0.16em]">AROMA LANE</h1>
        <p className="text-center text-xs uppercase tracking-[0.2em] text-secondary">Super Admin</p>
        <Input className="text-text" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" />
        <Input className="text-text" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password" />
        {error && <p className="text-sm text-red-300">{error}</p>}
        <Button type="submit" className="w-full">Sign in</Button>
      </form>
    </div>
  );
}

function Overview() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const load = useCallback(async (params = {}) => {
    try {
      const { data } = await api.get('/admin/stats', { params });
      setStats(data);
      setError('');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load dashboard');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <Panel title="Dashboard"><p className="text-accent">{error}</p></Panel>;
  if (!stats) return <Spinner />;

  const cards = [
    ['Revenue', inr(stats.revenue)],
    ['Paid orders', stats.paidOrders],
    ['All orders', stats.orders],
    ['Customers', stats.customers],
    ['Products', stats.products],
    ['Pending', stats.pending],
    ['Processing', stats.processing],
    ['Delivered', stats.completed],
    ['Cancelled', stats.cancelled],
    ['Low stock', stats.lowStock?.length || 0],
    ['Out of stock', stats.outOfStock?.length || 0],
  ];

  return (
    <Panel
      title="Dashboard"
      subtitle="Sales, stock, and recent activity"
      actions={
        <div className="flex flex-wrap items-end gap-2">
          <Field label="From"><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="To"><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
          <Button onClick={() => load({ from: from || undefined, to: to || undefined })}>Apply</Button>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="border border-border bg-surface p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
            <p className="mt-2 text-2xl font-medium">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="border border-border bg-surface p-4">
          <h2 className="font-display text-2xl">Recent orders</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {(stats.recentOrders || []).map((o) => (
              <li key={o._id} className="flex justify-between gap-3 border-b border-border/60 py-2">
                <span>{o.orderNumber}</span>
                <span className="text-muted">{o.status} · {inr(o.total)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-border bg-surface p-4">
          <h2 className="font-display text-2xl">Top selling</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {(stats.topSelling || []).map((t) => (
              <li key={t._id} className="flex justify-between gap-3 border-b border-border/60 py-2">
                <span>{t._id}</span>
                <span className="text-muted">{t.qty} sold · {inr(t.revenue)}</span>
              </li>
            ))}
            {!stats.topSelling?.length && <li className="text-muted">No paid sales in range yet.</li>}
          </ul>
        </div>
        <div className="border border-border bg-surface p-4">
          <h2 className="font-display text-2xl">Low stock</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {(stats.lowStock || []).slice(0, 8).map((p) => (
              <li key={p._id} className="flex items-center gap-3">
                <Thumb src={p.images?.[0]?.url} alt={p.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="text-xs text-accent">{p.variants?.map((v) => `${v.sizeLabel}:${v.stock}`).join(' · ')}</p>
                </div>
              </li>
            ))}
            {!stats.lowStock?.length && <li className="text-muted">All healthy.</li>}
          </ul>
        </div>
        <div className="border border-border bg-surface p-4">
          <h2 className="font-display text-2xl">Out of stock</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {(stats.outOfStock || []).slice(0, 8).map((p) => (
              <li key={p._id} className="flex items-center gap-3">
                <Thumb src={p.images?.[0]?.url} alt={p.name} />
                <p className="truncate font-medium">{p.name}</p>
              </li>
            ))}
            {!stats.outOfStock?.length && <li className="text-muted">None.</li>}
          </ul>
        </div>
      </div>
    </Panel>
  );
}

function emptyVariant() {
  return { sku: '', barcode: '', sizeLabel: '50ml', mrp: 2999, price: 2499, stock: 20 };
}

function ProductsAdmin() {
  const empty = {
    name: '',
    brand: '',
    gender: 'unisex',
    fragranceFamily: 'Woody',
    concentration: 'EDP',
    productType: 'perfume',
    description: '',
    image: '',
    image2: '',
    longevity: '',
    sillage: '',
    featured: false,
    bestseller: false,
    newArrival: false,
    collectionIds: [],
    variants: [emptyVariant()],
    notesTop: '',
    notesHeart: '',
    notesBase: '',
  };

  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [collections, setCollections] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, b, c] = await Promise.all([
        api.get('/admin/products'),
        api.get('/admin/brands'),
        api.get('/admin/collections'),
      ]);
      setProducts(p.data.products || []);
      setBrands(b.data.items || []);
      setCollections(c.data.items || []);
      setError('');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q.toLowerCase()) ||
          p.slug?.includes(q.toLowerCase()) ||
          p.brand?.name?.toLowerCase().includes(q.toLowerCase())
      ),
    [products, q]
  );

  function editProduct(p) {
    setEditing(p._id);
    setSelected(p);
    setForm({
      name: p.name,
      brand: p.brand?._id || p.brand || '',
      gender: p.gender,
      fragranceFamily: p.fragranceFamily || '',
      concentration: p.concentration || 'EDP',
      productType: p.productType || 'perfume',
      description: p.description || '',
      image: p.images?.[0]?.url || '',
      image2: p.images?.[1]?.url || '',
      longevity: p.longevity || '',
      sillage: p.sillage || '',
      featured: !!p.featured,
      bestseller: !!p.bestseller,
      newArrival: !!p.newArrival,
      collectionIds: (p.collections || []).map((c) => c._id || c),
      variants: (p.variants?.length ? p.variants : [emptyVariant()]).map((v) => ({ ...v })),
      notesTop: (p.notes?.top || []).join(', '),
      notesHeart: (p.notes?.heart || []).join(', '),
      notesBase: (p.notes?.base || []).join(', '),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateVariant(i, key, value) {
    setForm((prev) => {
      const variants = prev.variants.map((v, idx) => (idx === i ? { ...v, [key]: value } : v));
      return { ...prev, variants };
    });
  }

  async function save(e) {
    e.preventDefault();
    setMsg('');
    try {
      const images = [
        form.image ? { url: form.image, alt: form.name } : null,
        form.image2 ? { url: form.image2, alt: `${form.name} detail` } : null,
      ].filter(Boolean);
      if (!images.length) images.push({ url: placeholderImg, alt: form.name });

      const payload = {
        name: form.name,
        brand: form.brand,
        gender: form.gender,
        fragranceFamily: form.fragranceFamily,
        concentration: form.concentration,
        productType: form.productType,
        description: form.description,
        longevity: form.longevity,
        sillage: form.sillage,
        featured: form.featured,
        bestseller: form.bestseller,
        newArrival: form.newArrival,
        collections: form.collectionIds,
        images,
        notes: {
          top: form.notesTop.split(',').map((s) => s.trim()).filter(Boolean),
          heart: form.notesHeart.split(',').map((s) => s.trim()).filter(Boolean),
          base: form.notesBase.split(',').map((s) => s.trim()).filter(Boolean),
        },
        variants: form.variants.map((v, i) => ({
          sku: v.sku || `AL-${Date.now()}-${i}`,
          barcode: v.barcode || '',
          sizeLabel: v.sizeLabel,
          mrp: Number(v.mrp),
          price: Number(v.price),
          stock: Number(v.stock),
          weightGrams: Number(String(v.sizeLabel).replace(/\D/g, '')) || 0,
        })),
        status: 'active',
      };

      if (editing) await api.patch(`/admin/products/${editing}`, payload);
      else await api.post('/admin/products', payload);

      setMsg(editing ? 'Product updated' : 'Product created');
      setForm(empty);
      setEditing(null);
      await load();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Save failed');
    }
  }

  if (loading) return <Spinner />;
  if (error) {
    return (
      <Panel title="Products">
        <p className="text-accent">{error}</p>
        <Button className="mt-3" onClick={load}>Retry</Button>
      </Panel>
    );
  }

  return (
    <Panel title="Products" subtitle="Images, variants, notes, collections, and storefront flags">
      <form onSubmit={save} className="grid gap-4 border border-border bg-surface p-4 lg:grid-cols-[180px_1fr]">
        <div className="space-y-3">
          <Thumb src={form.image} alt="Preview" className="h-48 w-full" />
          {form.image2 && <Thumb src={form.image2} alt="Preview 2" className="h-28 w-full" />}
          <p className="text-xs text-muted">Live image preview</p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <Field label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
          <Field label="Brand">
            <select className="w-full border border-border px-3 py-2.5" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} required>
              <option value="">Select brand</option>
              {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
          </Field>
          <Field label="Type">
            <select className="w-full border border-border px-3 py-2.5" value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })}>
              <option value="perfume">Perfume</option>
              <option value="gift_set">Gift set</option>
              <option value="accessory">Accessory</option>
              <option value="sample">Sample</option>
            </select>
          </Field>
          <Field label="Gender">
            <select className="w-full border border-border px-3 py-2.5" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="unisex">Unisex</option>
            </select>
          </Field>
          <Field label="Family"><Input value={form.fragranceFamily} onChange={(e) => setForm({ ...form, fragranceFamily: e.target.value })} /></Field>
          <Field label="Concentration"><Input value={form.concentration} onChange={(e) => setForm({ ...form, concentration: e.target.value })} /></Field>
          <Field label="Primary image URL"><Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." /></Field>
          <Field label="Second image URL"><Input value={form.image2} onChange={(e) => setForm({ ...form, image2: e.target.value })} placeholder="https://..." /></Field>
          <Field label="Longevity"><Input value={form.longevity} onChange={(e) => setForm({ ...form, longevity: e.target.value })} /></Field>
          <Field label="Sillage"><Input value={form.sillage} onChange={(e) => setForm({ ...form, sillage: e.target.value })} /></Field>
          <div className="md:col-span-3 grid gap-3 md:grid-cols-3">
            <Field label="Top notes"><Input value={form.notesTop} onChange={(e) => setForm({ ...form, notesTop: e.target.value })} placeholder="Bergamot, Pepper" /></Field>
            <Field label="Heart notes"><Input value={form.notesHeart} onChange={(e) => setForm({ ...form, notesHeart: e.target.value })} /></Field>
            <Field label="Base notes"><Input value={form.notesBase} onChange={(e) => setForm({ ...form, notesBase: e.target.value })} /></Field>
          </div>
          <div className="md:col-span-3">
            <Field label="Description"><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          </div>

          <div className="md:col-span-3 border border-border p-3">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.14em] text-muted">Variants (size / price / stock)</p>
              <Button type="button" variant="outline" className="text-xs" onClick={() => setForm({ ...form, variants: [...form.variants, emptyVariant()] })}>
                + Add size
              </Button>
            </div>
            <div className="space-y-3">
              {form.variants.map((v, i) => (
                <div key={i} className="grid gap-2 md:grid-cols-6">
                  <Input placeholder="Size" value={v.sizeLabel} onChange={(e) => updateVariant(i, 'sizeLabel', e.target.value)} />
                  <Input placeholder="SKU" value={v.sku} onChange={(e) => updateVariant(i, 'sku', e.target.value)} />
                  <Input placeholder="Barcode" value={v.barcode} onChange={(e) => updateVariant(i, 'barcode', e.target.value)} />
                  <Input type="number" placeholder="MRP" value={v.mrp} onChange={(e) => updateVariant(i, 'mrp', e.target.value)} />
                  <Input type="number" placeholder="Price" value={v.price} onChange={(e) => updateVariant(i, 'price', e.target.value)} />
                  <div className="flex gap-2">
                    <Input type="number" placeholder="Stock" value={v.stock} onChange={(e) => updateVariant(i, 'stock', e.target.value)} />
                    {form.variants.length > 1 && (
                      <Button type="button" variant="ghost" className="text-accent" onClick={() => setForm({ ...form, variants: form.variants.filter((_, idx) => idx !== i) })}>
                        ×
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 flex flex-wrap gap-4 text-sm">
            {['featured', 'bestseller', 'newArrival'].map((k) => (
              <label key={k} className="flex items-center gap-2 capitalize">
                <input type="checkbox" checked={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} />
                {k}
              </label>
            ))}
          </div>

          <div className="md:col-span-3">
            <p className="mb-2 text-xs uppercase tracking-[0.14em] text-muted">Collections</p>
            <div className="flex flex-wrap gap-2">
              {collections.map((c) => {
                const on = form.collectionIds.includes(c._id);
                return (
                  <button
                    type="button"
                    key={c._id}
                    className={`border px-2 py-1 text-xs ${on ? 'border-primary bg-primary text-white' : 'border-border'}`}
                    onClick={() =>
                      setForm({
                        ...form,
                        collectionIds: on ? form.collectionIds.filter((id) => id !== c._id) : [...form.collectionIds, c._id],
                      })
                    }
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-3 flex gap-2">
            <Button type="submit">{editing ? 'Update product' : 'Add product'}</Button>
            {editing && (
              <Button type="button" variant="outline" onClick={() => { setEditing(null); setForm(empty); setSelected(null); }}>
                Cancel edit
              </Button>
            )}
          </div>
          {msg && <p className="md:col-span-3 text-sm text-secondary">{msg}</p>}
        </div>
      </form>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Input className="max-w-xs" placeholder="Search products / brands" value={q} onChange={(e) => setQ(e.target.value)} />
        <p className="text-sm text-muted">{filtered.length} products</p>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="overflow-x-auto border border-border bg-surface">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Brand</th>
                <th className="p-3">Price from</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const from = [...(p.variants || [])].sort((a, b) => a.price - b.price)[0];
                const stock = (p.variants || []).reduce((s, v) => s + (v.stock || 0), 0);
                return (
                  <tr key={p._id} className={`border-b border-border/70 ${selected?._id === p._id ? 'bg-secondary/5' : ''}`}>
                    <td className="p-3">
                      <button type="button" className="flex items-center gap-3 text-left" onClick={() => setSelected(p)}>
                        <Thumb src={p.images?.[0]?.url} alt={p.name} />
                        <div>
                          <p className="font-medium">{p.name}</p>
                          <p className="text-xs text-muted">{p.productType} · {p.status}</p>
                        </div>
                      </button>
                    </td>
                    <td className="p-3">{p.brand?.name}</td>
                    <td className="p-3">{from ? inr(from.price) : '—'}</td>
                    <td className={`p-3 ${stock <= 5 ? 'text-accent font-medium' : ''}`}>{stock}</td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <Button variant="outline" className="text-xs" onClick={() => editProduct(p)}>Edit</Button>
                        <Button
                          variant="ghost"
                          className="text-xs text-accent"
                          onClick={async () => {
                            await api.delete(`/admin/products/${p._id}`);
                            if (selected?._id === p._id) setSelected(null);
                            load();
                          }}
                        >
                          Archive
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!filtered.length && <p className="p-6 text-muted">No products found.</p>}
        </div>

        <div className="h-fit border border-border bg-surface p-4">
          <h2 className="font-display text-2xl">Product detail</h2>
          {!selected ? (
            <p className="mt-3 text-sm text-muted">Select a product to inspect images, notes, and variants.</p>
          ) : (
            <div className="mt-4 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-2">
                {(selected.images?.length ? selected.images : [{ url: '' }]).map((img, i) => (
                  <Thumb key={i} src={img.url} alt={selected.name} className="h-40 w-full" />
                ))}
              </div>
              <div>
                <p className="font-medium text-lg">{selected.name}</p>
                <p className="text-muted">{selected.brand?.name} · {selected.gender} · {selected.fragranceFamily}</p>
              </div>
              <p className="text-muted">{selected.description}</p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="border border-border p-2"><p className="text-muted">Longevity</p><p>{selected.longevity || '—'}</p></div>
                <div className="border border-border p-2"><p className="text-muted">Sillage</p><p>{selected.sillage || '—'}</p></div>
                <div className="border border-border p-2"><p className="text-muted">Conc.</p><p>{selected.concentration || '—'}</p></div>
              </div>
              <div>
                <p className="mb-1 text-xs uppercase tracking-[0.14em] text-muted">Notes</p>
                <p>Top: {(selected.notes?.top || []).join(', ') || '—'}</p>
                <p>Heart: {(selected.notes?.heart || []).join(', ') || '—'}</p>
                <p>Base: {(selected.notes?.base || []).join(', ') || '—'}</p>
              </div>
              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.14em] text-muted">Variants</p>
                <ul className="space-y-2">
                  {(selected.variants || []).map((v) => (
                    <li key={v.sku} className="flex justify-between border-b border-border/60 py-1">
                      <span>{v.sizeLabel} · {v.sku}</span>
                      <span>{inr(v.price)} / {v.stock} left</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button variant="outline" onClick={() => editProduct(selected)}>Edit this product</Button>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}

function InventoryAdmin() {
  const [products, setProducts] = useState([]);
  const [sku, setSku] = useState('');
  const [stock, setStock] = useState(0);
  const [reason, setReason] = useState('manual adjustment');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await api.get('/admin/products');
    setProducts(data.products || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const rows = products.flatMap((p) =>
    (p.variants || []).map((v) => ({
      product: p.name,
      image: p.images?.[0]?.url,
      sku: v.sku,
      sizeLabel: v.sizeLabel,
      stock: v.stock,
      price: v.price,
    }))
  );

  async function save(e) {
    e.preventDefault();
    try {
      await api.post('/admin/inventory', { sku, stock: Number(stock), reason });
      setMsg('Stock updated');
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Update failed');
    }
  }

  if (loading) return <Spinner />;

  return (
    <Panel title="Inventory" subtitle="Variant-level stock with product images">
      <form onSubmit={save} className="grid gap-3 border border-border bg-surface p-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <Field label="SKU">
            <select
              className="w-full border border-border px-3 py-2.5"
              value={sku}
              onChange={(e) => {
                setSku(e.target.value);
                const row = rows.find((r) => r.sku === e.target.value);
                if (row) setStock(row.stock);
              }}
            >
              <option value="">Select SKU</option>
              {rows.map((r) => (
                <option key={r.sku} value={r.sku}>{r.product} — {r.sizeLabel} ({r.sku})</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Stock"><Input type="number" value={stock} onChange={(e) => setStock(e.target.value)} /></Field>
        <Field label="Reason"><Input value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
        <Button type="submit" className="md:col-span-4 md:w-fit">Update stock</Button>
        {msg && <p className="md:col-span-4 text-sm text-secondary">{msg}</p>}
      </form>

      <div className="mt-6 overflow-x-auto border border-border bg-surface">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase text-muted">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Size</th>
              <th className="p-3">SKU</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.sku} className="border-b border-border/70">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <Thumb src={r.image} alt={r.product} />
                    <span>{r.product}</span>
                  </div>
                </td>
                <td className="p-3">{r.sizeLabel}</td>
                <td className="p-3">{r.sku}</td>
                <td className="p-3">{inr(r.price)}</td>
                <td className={`p-3 ${r.stock <= 5 ? 'font-medium text-accent' : ''}`}>{r.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function MediaCrud({ title, path, fields, subtitle }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(Object.fromEntries(fields.map((f) => [f.key, f.default ?? ''])));
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const imageKey = fields.find((f) => f.preview)?.key;

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/${path}`);
      setItems(data.items || []);
      setError('');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [path]);

  async function save(e) {
    e.preventDefault();
    setMsg('');
    try {
      const body = { ...form };
      fields.forEach((f) => {
        if (f.type === 'number' && body[f.key] !== '') body[f.key] = Number(body[f.key]);
        if (f.type === 'checkbox') body[f.key] = !!body[f.key];
      });
      if (path === 'coupons' && body.code) body.code = String(body.code).toUpperCase();
      if (editing) await api.patch(`/admin/${path}/${editing}`, body);
      else await api.post(`/admin/${path}`, body);
      setForm(Object.fromEntries(fields.map((f) => [f.key, f.default ?? ''])));
      setEditing(null);
      setMsg(editing ? 'Updated' : 'Created');
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Save failed');
    }
  }

  if (loading) return <Spinner />;
  if (error) return <Panel title={title}><p className="text-accent">{error}</p><Button className="mt-3" onClick={load}>Retry</Button></Panel>;

  return (
    <Panel title={title} subtitle={subtitle}>
      <form
        onSubmit={save}
        className={`grid gap-4 border border-border bg-surface p-4 ${imageKey ? 'md:grid-cols-[180px_1fr]' : ''}`}
      >
        {imageKey ? (
          <div>
            <Thumb src={form[imageKey]} alt="Preview" className="h-44 w-full" emptyLabel="No image" />
            <p className="mt-2 text-xs text-muted">Image preview</p>
          </div>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {fields.map((f) =>
            f.type === 'textarea' ? (
              <div key={f.key} className="sm:col-span-2 xl:col-span-3">
                <Field label={f.label || f.key}>
                  <Textarea rows={4} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                </Field>
              </div>
            ) : f.type === 'select' ? (
              <Field key={f.key} label={f.label || f.key}>
                <select className="w-full border border-border px-3 py-2.5" value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                  {(f.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </Field>
            ) : f.type === 'checkbox' ? (
              <label key={f.key} className="flex items-center gap-2 self-end pb-2 text-sm">
                <input type="checkbox" checked={!!form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })} />
                {f.label || f.key}
              </label>
            ) : (
              <Field key={f.key} label={f.label || f.key}>
                <Input type={f.type || 'text'} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
              </Field>
            )
          )}
          <div className="flex gap-2 sm:col-span-2 xl:col-span-3">
            <Button type="submit">{editing ? 'Update' : 'Create'}</Button>
            {editing && (
              <Button type="button" variant="outline" onClick={() => { setEditing(null); setForm(Object.fromEntries(fields.map((f) => [f.key, f.default ?? '']))); }}>
                Cancel
              </Button>
            )}
          </div>
          {msg && <p className="text-sm text-secondary sm:col-span-2 xl:col-span-3">{msg}</p>}
        </div>
      </form>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <div key={item._id} className="border border-border bg-surface p-3">
            {imageKey && <Thumb src={item[imageKey] || item.logo || item.image} alt={item.name || item.title} className="mb-3 h-36 w-full" />}
            <p className="font-medium">{item.name || item.title || item.code || item.question}</p>
            <p className="mt-1 text-xs text-muted">
              {item.slug || item.placement || item.type || item.href || item.kind || ''}
              {item.type === 'percent' || item.type === 'fixed' || item.type === 'free_shipping'
                ? ` · value ${item.value ?? 0}${item.minOrder ? ` · min ${inr(item.minOrder)}` : ''}`
                : ''}
            </p>
            {item.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{item.description}</p>}
            {item.subtitle && <p className="mt-1 text-sm text-muted">{item.subtitle}</p>}
            {item.answer && <p className="mt-2 line-clamp-3 text-sm text-muted">{item.answer}</p>}
            {item.body && <p className="mt-2 line-clamp-3 text-sm text-muted">{item.body}</p>}
            <div className="mt-3 flex gap-2">
              <Button
                variant="outline"
                className="text-xs"
                onClick={() => {
                  setEditing(item._id);
                  const next = {};
                  fields.forEach((f) => { next[f.key] = item[f.key] ?? f.default ?? ''; });
                  setForm(next);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Edit
              </Button>
              <Button
                variant="ghost"
                className="text-xs text-accent"
                onClick={async () => {
                  await api.delete(`/admin/${path}/${item._id}`);
                  load();
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
        {!items.length && <p className="text-muted">No items yet.</p>}
      </div>
    </Panel>
  );
}

function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await api.get('/admin/orders', { params: status ? { status } : {} });
    setOrders(data.orders || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, [status]);

  async function update(id, body) {
    const { data } = await api.patch(`/admin/orders/${id}`, body);
    setSelected(data.order);
    load();
  }

  return (
    <Panel
      title="Orders"
      subtitle="Customer details, payment, tracking, and timeline"
      actions={
        <select className="border border-border px-3 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      }
    >
      {loading ? <Spinner /> : (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3">
            {orders.map((o) => (
              <button
                key={o._id}
                onClick={() => setSelected(o)}
                className={`w-full border p-4 text-left ${selected?._id === o._id ? 'border-secondary bg-surface' : 'border-border bg-surface/70'}`}
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-medium">{o.orderNumber}</p>
                    <p className="text-sm text-muted">{o.contact?.name} · {o.contact?.phone}</p>
                  </div>
                  <div className="text-right text-sm">
                    <p>{inr(o.total)}</p>
                    <p className="text-muted">{o.status}</p>
                  </div>
                </div>
              </button>
            ))}
            {!orders.length && <p className="text-muted">No orders.</p>}
          </div>
          {selected && (
            <div className="h-fit border border-border bg-surface p-4">
              <h2 className="font-display text-2xl">{selected.orderNumber}</h2>
              <p className="mt-1 text-sm text-muted">{selected.contact?.email} · {selected.contact?.phone}</p>
              <p className="mt-2 text-sm">{selected.address?.line1}, {selected.address?.city}, {selected.address?.state} {selected.address?.pincode}</p>
              <ul className="mt-4 space-y-2 border-y border-border py-3 text-sm">
                {selected.items?.map((i, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Thumb src={i.image} alt={i.name} className="h-12 w-10 shrink-0" />
                      <span className="truncate">{i.name} ({i.sizeLabel}) × {i.qty}{i.isSample ? ' · sample' : ''}</span>
                    </div>
                    <span className="shrink-0">{i.isSample ? 'Free' : inr(i.price * i.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 space-y-1 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span>{inr(selected.subtotal)}</span></div>
                <div className="flex justify-between"><span>Discount</span><span>-{inr(selected.discount)}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span>{inr(selected.shipping)}</span></div>
                <div className="flex justify-between"><span>Tax</span><span>{inr(selected.tax)}</span></div>
                <div className="flex justify-between font-medium"><span>Total</span><span>{inr(selected.total)}</span></div>
                <p className="text-muted">Payment: {selected.payment?.method} / {selected.payment?.status}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
                  <Button key={s} variant="outline" className="text-xs" onClick={() => update(selected._id, { status: s, note: `Marked ${s}` })}>{s}</Button>
                ))}
              </div>
              <div className="mt-3 grid gap-2">
                <Input placeholder="Tracking number" defaultValue={selected.trackingNumber} onBlur={(e) => e.target.value && update(selected._id, { trackingNumber: e.target.value, carrier: 'Delhivery', status: 'shipped', note: 'Shipped' })} />
                <Input placeholder="Internal note" defaultValue={selected.notes} onBlur={(e) => update(selected._id, { notes: e.target.value })} />
                <Button variant="ghost" className="justify-start text-xs" onClick={() => update(selected._id, { refund: { status: 'recorded', amount: selected.total, note: 'Refund recorded' } })}>Record refund</Button>
                <Button variant="outline" className="text-xs" onClick={() => window.print()}>Print invoice view</Button>
              </div>
              <ol className="mt-4 space-y-2 border-l border-border pl-4 text-xs text-muted">
                {(selected.timeline || []).map((t, i) => (
                  <li key={i}>
                    <p className="font-medium text-text">{t.status}</p>
                    <p>{t.note} · {new Date(t.at).toLocaleString()}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

function CustomersAdmin() {
  const [customers, setCustomers] = useState([]);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const [orders, setOrders] = useState([]);

  async function load(query = q) {
    const { data } = await api.get('/admin/customers', { params: query ? { q: query } : {} });
    setCustomers(data.customers || []);
  }
  useEffect(() => { load(); }, []);

  async function openCustomer(c) {
    setSelected(c);
    const { data } = await api.get('/admin/orders');
    setOrders((data.orders || []).filter((o) => String(o.user || '') === String(c._id) || o.contact?.email === c.email));
  }

  return (
    <Panel title="Customers" subtitle="Search, account status, addresses, and order history">
      <div className="flex gap-2">
        <Input className="max-w-sm" placeholder="Search name, email, phone" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button onClick={() => load(q)}>Search</Button>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ul className="space-y-2">
          {customers.map((c) => (
            <li key={c._id}>
              <button onClick={() => openCustomer(c)} className="flex w-full items-center justify-between border border-border bg-surface p-3 text-left text-sm">
                <span>{c.name} · {c.email}</span>
                <span className={c.status === 'disabled' ? 'text-accent' : 'text-muted'}>{c.status}</span>
              </button>
            </li>
          ))}
        </ul>
        {selected && (
          <div className="border border-border bg-surface p-4">
            <h2 className="font-display text-2xl">{selected.name}</h2>
            <p className="text-sm text-muted">{selected.email} · {selected.phone || 'No phone'}</p>
            <Button
              className="mt-3"
              variant="outline"
              onClick={async () => {
                await api.patch(`/admin/customers/${selected._id}`, { status: selected.status === 'active' ? 'disabled' : 'active' });
                load();
                setSelected({ ...selected, status: selected.status === 'active' ? 'disabled' : 'active' });
              }}
            >
              {selected.status === 'active' ? 'Disable account' : 'Enable account'}
            </Button>
            <h3 className="mt-6 font-medium">Addresses</h3>
            <ul className="mt-2 space-y-2 text-sm text-muted">
              {(selected.addresses || []).map((a) => (
                <li key={a._id}>{a.line1}, {a.city}, {a.state} {a.pincode}</li>
              ))}
              {!selected.addresses?.length && <li>No saved addresses</li>}
            </ul>
            <h3 className="mt-6 font-medium">Orders</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {orders.map((o) => (
                <li key={o._id} className="flex justify-between">
                  <span>{o.orderNumber}</span>
                  <span>{o.status} · {inr(o.total)}</span>
                </li>
              ))}
              {!orders.length && <li className="text-muted">No orders found</li>}
            </ul>
          </div>
        )}
      </div>
    </Panel>
  );
}

function ReviewsAdmin() {
  const [reviews, setReviews] = useState([]);
  async function load() {
    const { data } = await api.get('/admin/reviews');
    setReviews(data.reviews || []);
  }
  useEffect(() => { load(); }, []);
  return (
    <Panel title="Reviews" subtitle="Approve, reject, or feature customer reviews">
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r._id} className="border border-border bg-surface p-4 text-sm">
            <div className="flex gap-3">
              <Thumb src={r.product?.images?.[0]?.url} alt={r.product?.name} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{r.product?.name || 'Product'} · {r.rating}★ · {r.status}{r.featured ? ' · featured' : ''}</p>
                <p className="text-muted">{r.user?.name} · {r.user?.email}</p>
                <p className="mt-2">{r.title}</p>
                <p className="text-muted">{r.body}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => api.patch(`/admin/reviews/${r._id}`, { status: 'approved' }).then(load)}>Approve</Button>
              <Button variant="ghost" onClick={() => api.patch(`/admin/reviews/${r._id}`, { status: 'rejected' }).then(load)}>Reject</Button>
              <Button variant="outline" onClick={() => api.patch(`/admin/reviews/${r._id}`, { featured: !r.featured }).then(load)}>{r.featured ? 'Unfeature' : 'Feature'}</Button>
            </div>
          </div>
        ))}
        {!reviews.length && <p className="text-muted">No reviews yet.</p>}
      </div>
    </Panel>
  );
}

function StaffAdmin() {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'product_manager' });
  const [msg, setMsg] = useState('');

  async function load() {
    const { data } = await api.get('/admin/staff');
    setStaff(data.staff || []);
  }
  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    try {
      await api.post('/admin/staff', form);
      setForm({ name: '', email: '', password: '', role: 'product_manager' });
      setMsg('Staff created');
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Failed');
    }
  }

  return (
    <Panel title="Staff & roles" subtitle="Create staff users and toggle access">
      <form onSubmit={create} className="grid gap-3 border border-border bg-surface p-4 md:grid-cols-2">
        <Field label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Email"><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Password"><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        <Field label="Role">
          <select className="w-full border border-border px-3 py-2.5" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {staffRoles.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </Field>
        <Button type="submit" className="md:col-span-2 md:w-fit">Add staff</Button>
        {msg && <p className="md:col-span-2 text-sm text-secondary">{msg}</p>}
      </form>
      <ul className="mt-6 space-y-2">
        {staff.map((s) => (
          <li key={s._id} className="flex items-center justify-between border border-border bg-surface p-3 text-sm">
            <span>{s.name} · {s.email} · {s.role}</span>
            <Button variant="outline" className="text-xs" onClick={async () => { await api.patch(`/admin/staff/${s._id}`, { status: s.status === 'active' ? 'disabled' : 'active' }); load(); }}>
              {s.status === 'active' ? 'Disable' : 'Enable'}
            </Button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function NewsletterAdmin() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/newsletter');
      setSubscribers(data.subscribers || []);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  if (loading) return <Spinner />;

  return (
    <Panel title="Newsletter" subtitle="Emails from the footer “Join” signup — shows “Subscribed. Welcome to the lane.”">
      <p className="mb-4 text-sm text-muted">{subscribers.length} subscribers</p>
      <div className="overflow-x-auto border border-border bg-surface">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase text-muted">
            <tr>
              <th className="p-3">Email</th>
              <th className="p-3">Joined</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subscribers.map((s) => (
              <tr key={s._id} className="border-b border-border/70">
                <td className="p-3 font-medium">{s.email}</td>
                <td className="p-3 text-muted">{s.createdAt ? new Date(s.createdAt).toLocaleString() : '—'}</td>
                <td className="p-3">
                  <Button
                    variant="ghost"
                    className="text-xs text-accent"
                    onClick={async () => {
                      await api.delete(`/admin/newsletter/${s._id}`);
                      load();
                    }}
                  >
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!subscribers.length && <p className="p-6 text-muted">No newsletter signups yet. Use the footer form on the storefront.</p>}
      </div>
    </Panel>
  );
}

function ContactsAdmin() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/contacts');
      setContacts(data.contacts || []);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  if (loading) return <Spinner />;

  return (
    <Panel title="Contact inbox" subtitle="Messages from the /contact form">
      <div className="space-y-3">
        {contacts.map((c) => (
          <div key={c._id} className={`border border-border bg-surface p-4 ${c.status === 'new' ? 'border-secondary' : ''}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">{c.name} · {c.email}{c.phone ? ` · ${c.phone}` : ''}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted">{c.status} · {new Date(c.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                {c.status === 'new' && (
                  <Button variant="outline" className="text-xs" onClick={async () => { await api.patch(`/admin/contacts/${c._id}`, { status: 'read' }); load(); }}>
                    Mark read
                  </Button>
                )}
                <Button variant="ghost" className="text-xs text-accent" onClick={async () => { await api.delete(`/admin/contacts/${c._id}`); load(); }}>
                  Delete
                </Button>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted whitespace-pre-line">{c.message}</p>
          </div>
        ))}
        {!contacts.length && <p className="text-muted">No contact messages yet.</p>}
      </div>
    </Panel>
  );
}

function SettingsAdmin() {
  const [settings, setSettings] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    api.get('/admin/settings').then((r) => setSettings(r.data.settings));
  }, []);
  if (!settings) return <Spinner />;

  const fields = [
    ['shippingFlat', 'Flat shipping (₹)', 'number'],
    ['freeShippingThreshold', 'Free shipping threshold (₹)', 'number'],
    ['taxRate', 'Tax rate (e.g. 0.18)', 'number'],
    ['codAdvance', 'COD advance (₹)', 'number'],
    ['sampleThreshold', 'Sample unlock threshold (₹)', 'number'],
    ['sampleAllowance', 'Max complimentary samples', 'number'],
    ['lowStockThreshold', 'Low stock alert level', 'number'],
    ['supportEmail', 'Support email', 'text'],
    ['supportPhone', 'Support phone', 'text'],
  ];

  const testimonials = settings.testimonials || [];

  async function save(e) {
    e.preventDefault();
    const payload = {
      shippingFlat: settings.shippingFlat,
      freeShippingThreshold: settings.freeShippingThreshold,
      taxRate: settings.taxRate,
      codAdvance: settings.codAdvance,
      sampleThreshold: settings.sampleThreshold,
      sampleAllowance: settings.sampleAllowance,
      lowStockThreshold: settings.lowStockThreshold,
      supportEmail: settings.supportEmail,
      supportPhone: settings.supportPhone,
      codEnabled: settings.codEnabled,
      testimonials: settings.testimonials,
    };
    const { data } = await api.patch('/admin/settings', payload);
    setSettings(data.settings);
    setMsg('Saved. The cart uses these numbers now.');
  }

  function updateTestimonial(index, key, value) {
    const next = testimonials.map((t, i) => (i === index ? { ...t, [key]: value } : t));
    setSettings({ ...settings, testimonials: next });
  }

  return (
    <Panel title="Shipping & payments" subtitle="These numbers change the cart. Shop sentences, menus, and the announcement bar are under Words & menus.">
      <form onSubmit={save} className="grid max-w-3xl gap-8">
        <div className="grid max-w-xl gap-3">
          {fields.map(([k, label, type]) => (
            <Field key={k} label={label}>
              <Input
                type={type === 'number' ? 'number' : 'text'}
                step={k === 'taxRate' ? '0.01' : undefined}
                value={settings[k] ?? ''}
                onChange={(e) => setSettings({ ...settings, [k]: type === 'number' ? Number(e.target.value) : e.target.value })}
              />
            </Field>
          ))}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!settings.codEnabled} onChange={(e) => setSettings({ ...settings, codEnabled: e.target.checked })} />
            COD enabled
          </label>
        </div>

        <div className="border border-border bg-surface p-4">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl">Notes from customers</h2>
              <p className="mt-1 text-sm text-muted">Homepage “Worn and loved” testimonials</p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setSettings({
                  ...settings,
                  testimonials: [...testimonials, { name: '', quote: '', rating: 5 }],
                })
              }
            >
              + Add quote
            </Button>
          </div>
          <div className="space-y-4">
            {testimonials.map((t, i) => (
              <div key={i} className="grid gap-3 border border-border/70 p-3 md:grid-cols-[1fr_100px_auto]">
                <Field label="Name">
                  <Input value={t.name || ''} onChange={(e) => updateTestimonial(i, 'name', e.target.value)} />
                </Field>
                <Field label="Rating">
                  <Input
                    type="number"
                    min={1}
                    max={5}
                    value={t.rating ?? 5}
                    onChange={(e) => updateTestimonial(i, 'rating', Number(e.target.value))}
                  />
                </Field>
                <Button
                  type="button"
                  variant="ghost"
                  className="self-end text-xs text-accent"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      testimonials: testimonials.filter((_, idx) => idx !== i),
                    })
                  }
                >
                  Remove
                </Button>
                <div className="md:col-span-3">
                  <Field label="Quote">
                    <Textarea rows={3} value={t.quote || ''} onChange={(e) => updateTestimonial(i, 'quote', e.target.value)} />
                  </Field>
                </div>
              </div>
            ))}
            {!testimonials.length && <p className="text-sm text-muted">No testimonials yet. Add quotes for the homepage.</p>}
          </div>
        </div>

        <div>
          <Button type="submit">Save settings</Button>
          {msg && <p className="mt-2 text-sm text-secondary">{msg}</p>}
        </div>
      </form>
    </Panel>
  );
}

export default function AdminApp() {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(bootstrapAuth());
  }, [dispatch]);

  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />
      <Route element={<AdminShell />}>
        <Route index element={<Overview />} />
        <Route path="guide" element={<GuideAdmin />} />
        <Route path="website" element={<WebsiteAdmin />} />
        <Route path="products" element={<ProductsAdmin />} />
        <Route path="inventory" element={<InventoryAdmin />} />
        <Route
          path="brands"
          element={
            <MediaCrud
              title="Brands"
              path="brands"
              subtitle="Logo, banner, SEO, and brand copy"
              fields={[
                { key: 'name', label: 'Name' },
                { key: 'slug', label: 'Slug (optional)' },
                { key: 'description', label: 'Description', type: 'textarea' },
                { key: 'logo', label: 'Logo URL', preview: true },
                { key: 'banner', label: 'Banner URL' },
                { key: 'seoTitle', label: 'SEO title' },
                { key: 'seoDescription', label: 'SEO description' },
                { key: 'sort', label: 'Sort', type: 'number', default: 0 },
              ]}
            />
          }
        />
        <Route
          path="collections"
          element={
            <MediaCrud
              title="Collections"
              path="collections"
              subtitle="Homepage and PLP collection tiles"
              fields={[
                { key: 'name', label: 'Name' },
                { key: 'slug', label: 'Slug (optional)' },
                { key: 'description', label: 'Description', type: 'textarea' },
                { key: 'image', label: 'Image URL', preview: true },
                {
                  key: 'kind',
                  label: 'Kind',
                  type: 'select',
                  default: 'category',
                  options: [
                    { value: 'category', label: 'Category' },
                    { value: 'campaign', label: 'Campaign' },
                    { value: 'gender', label: 'Gender' },
                    { value: 'family', label: 'Family' },
                    { value: 'gift', label: 'Gift' },
                    { value: 'sale', label: 'Sale' },
                  ],
                },
                { key: 'featured', label: 'Featured on homepage', type: 'checkbox', default: false },
                { key: 'sort', label: 'Sort', type: 'number', default: 0 },
              ]}
            />
          }
        />
        <Route path="orders" element={<OrdersAdmin />} />
        <Route path="customers" element={<CustomersAdmin />} />
        <Route
          path="coupons"
          element={
            <MediaCrud
              title="Coupons"
              path="coupons"
              subtitle="Percent, fixed, and free-shipping offers"
              fields={[
                { key: 'code', label: 'Code' },
                {
                  key: 'type',
                  label: 'Type',
                  type: 'select',
                  default: 'percent',
                  options: [
                    { value: 'percent', label: 'Percent' },
                    { value: 'fixed', label: 'Fixed' },
                    { value: 'free_shipping', label: 'Free shipping' },
                  ],
                },
                { key: 'value', label: 'Value', type: 'number', default: 10 },
                { key: 'minOrder', label: 'Min order', type: 'number', default: 0 },
                { key: 'maxDiscount', label: 'Max discount', type: 'number', default: 0 },
                { key: 'usageLimit', label: 'Usage limit', type: 'number', default: 0 },
                { key: 'active', label: 'Active', type: 'checkbox', default: true },
                { key: 'firstOrderOnly', label: 'First order only', type: 'checkbox', default: false },
              ]}
            />
          }
        />
        <Route path="reviews" element={<ReviewsAdmin />} />
        <Route
          path="banners"
          element={
            <MediaCrud
              title="Banners / homepage CMS"
              path="banners"
              subtitle="Hero, promo, and story images"
              fields={[
                {
                  key: 'placement',
                  label: 'Placement',
                  type: 'select',
                  default: 'hero',
                  options: [
                    { value: 'hero', label: 'Hero' },
                    { value: 'promo', label: 'Promo' },
                    { value: 'story', label: 'Story' },
                  ],
                },
                { key: 'eyebrow', label: 'Eyebrow (small label)' },
                { key: 'title', label: 'Title' },
                { key: 'subtitle', label: 'Subtitle' },
                { key: 'ctaLabel', label: 'CTA label' },
                { key: 'href', label: 'Link href' },
                { key: 'image', label: 'Image URL', preview: true },
                { key: 'sort', label: 'Sort', type: 'number', default: 0 },
                { key: 'active', label: 'Active', type: 'checkbox', default: true },
              ]}
            />
          }
        />
        <Route
          path="pages"
          element={
            <MediaCrud
              title="Static pages"
              path="pages"
              subtitle="About, policies, and content pages"
              fields={[
                { key: 'title', label: 'Title' },
                { key: 'slug', label: 'Slug' },
                { key: 'body', label: 'Body', type: 'textarea' },
                { key: 'seoTitle', label: 'SEO title' },
                { key: 'seoDescription', label: 'SEO description' },
              ]}
            />
          }
        />
        <Route
          path="faqs"
          element={
            <MediaCrud
              title="FAQs"
              path="faqs"
              subtitle="Customer support Q&A"
              fields={[
                { key: 'question', label: 'Question' },
                { key: 'answer', label: 'Answer', type: 'textarea' },
                { key: 'sort', label: 'Sort', type: 'number', default: 0 },
                { key: 'active', label: 'Active', type: 'checkbox', default: true },
              ]}
            />
          }
        />
        <Route path="newsletter" element={<NewsletterAdmin />} />
        <Route path="contacts" element={<ContactsAdmin />} />
        <Route path="staff" element={<StaffAdmin />} />
        <Route path="settings" element={<SettingsAdmin />} />
      </Route>
    </Routes>
  );
}
