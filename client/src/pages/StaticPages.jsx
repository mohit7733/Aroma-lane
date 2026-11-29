import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../lib/api';
import Seo from '../components/Seo';
import ProductCard from '../components/ProductCard';
import { Button, Input, Spinner, Textarea, EmptyState } from '../components/ui';

export function SearchPage() {
  const q = new URLSearchParams(window.location.search).get('q') || '';
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get('/products', { params: { q, limit: 24 } }).then((r) => setData(r.data));
  }, [q]);
  if (!data) return <Spinner />;
  return (
    <div className="container-pad py-10">
      <Seo title={`Search: ${q}`} />
      <h1 className="font-display text-4xl">Search “{q}”</h1>
      <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
        {data.products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      {!data.products.length && <EmptyState title="No matches" />}
    </div>
  );
}

export function BrandsPage() {
  const [brands, setBrands] = useState([]);
  useEffect(() => {
    api.get('/brands').then((r) => setBrands(r.data.brands || []));
  }, []);
  return (
    <div className="container-pad py-10">
      <Seo title="Brands" />
      <h1 className="font-display text-4xl">Brands</h1>
      <p className="mt-2 text-muted">Fragrance houses stocked at AROMA LANE</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {brands.map((b) => (
          <Link key={b._id} to={`/brands/${b.slug}`} className="group overflow-hidden border border-border bg-surface">
            <div className="aspect-[16/10] overflow-hidden bg-[#efe8dc]">
              {(b.banner || b.logo) && (
                <img
                  src={b.banner || b.logo}
                  alt={b.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              )}
            </div>
            <div className="p-5">
              <h2 className="font-display text-2xl">{b.name}</h2>
              <p className="mt-2 text-sm text-muted line-clamp-2">{b.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function BrandPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get(`/brands/${slug}`).then((r) => setData(r.data));
  }, [slug]);
  if (!data) return <Spinner />;
  return (
    <div>
      {(data.brand.banner || data.brand.logo) && (
        <div className="relative min-h-[36vh] overflow-hidden bg-[#171412]">
          <img
            src={data.brand.banner || data.brand.logo}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="container-pad relative flex min-h-[36vh] items-end pb-10 pt-24 text-white">
            <div>
              <h1 className="font-display text-4xl md:text-6xl">{data.brand.name}</h1>
              <p className="mt-3 max-w-2xl text-white/80">{data.brand.description}</p>
            </div>
          </div>
        </div>
      )}
      <div className="container-pad py-10">
        <Seo title={data.brand.name} description={data.brand.description} />
        {!(data.brand.banner || data.brand.logo) && (
          <>
            <h1 className="font-display text-4xl">{data.brand.name}</h1>
            <p className="mt-3 max-w-2xl text-muted">{data.brand.description}</p>
          </>
        )}
        <p className="mb-6 text-sm text-muted">{data.products.length} products</p>
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {data.products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {!data.products.length && <EmptyState title="No products for this house yet" />}
      </div>
    </div>
  );
}

export function PageView() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [faqs, setFaqs] = useState([]);

  useEffect(() => {
    if (slug === 'faq') {
      api.get('/faqs').then((r) => setFaqs(r.data.faqs || []));
      setPage({ title: 'FAQ', body: '' });
    } else {
      api.get(`/pages/${slug}`).then((r) => setPage(r.data.page)).catch(() => setPage(null));
    }
  }, [slug]);

  if (page === null) return <EmptyState title="Page not found" />;
  if (!page) return <Spinner />;

  return (
    <div className="container-pad max-w-3xl py-14">
      <Seo title={page.title} />
      <h1 className="font-display text-4xl">{page.title}</h1>
      {slug === 'faq' ? (
        <div className="mt-8 space-y-4">
          {faqs.map((f) => (
            <details key={f._id} className="border border-border bg-surface p-4">
              <summary className="cursor-pointer font-medium">{f.question}</summary>
              <p className="mt-3 text-muted">{f.answer}</p>
            </details>
          ))}
        </div>
      ) : (
        <p className="mt-6 whitespace-pre-line leading-relaxed text-muted">{page.body}</p>
      )}
    </div>
  );
}

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [ok, setOk] = useState('');
  async function submit(e) {
    e.preventDefault();
    await api.post('/contact', form);
    setOk('Message sent. We will reply soon.');
    setForm({ name: '', email: '', phone: '', message: '' });
  }
  return (
    <div className="container-pad max-w-xl py-14">
      <Seo title="Contact" />
      <h1 className="font-display text-4xl">Contact</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Textarea rows={5} placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        <Button type="submit">Send</Button>
      </form>
      {ok && <p className="mt-3 text-secondary">{ok}</p>}
    </div>
  );
}
