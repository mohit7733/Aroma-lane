import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { inr } from '../lib/api';
import ProductCard from '../components/ProductCard';
import Seo from '../components/Seo';
import { Button, Spinner } from '../components/ui';
import { addToCart } from '../store/cartSlice';
import { openCart, showToast } from '../store/uiSlice';
import { useSiteContent } from '../lib/siteContent';

function pushRecent(slug) {
  const key = 'al_recent';
  const prev = JSON.parse(localStorage.getItem(key) || '[]').filter((s) => s !== slug);
  localStorage.setItem(key, JSON.stringify([slug, ...prev].slice(0, 8)));
}

export default function ProductPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const site = useSiteContent();
  const pageCopy = site?.productPage;
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [sku, setSku] = useState('');
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [tab, setTab] = useState('description');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    api.get(`/products/${slug}`).then((r) => {
      setProduct(r.data.product);
      setImg(0);
      setTab('description');
      const first = r.data.product.variants.find((v) => v.stock > 0) || r.data.product.variants[0];
      setSku(first?.sku || '');
      pushRecent(slug);
      const slugs = JSON.parse(localStorage.getItem('al_recent') || '[]').filter((s) => s !== slug).slice(0, 4);
      if (slugs.length) {
        Promise.all(slugs.map((s) => api.get(`/products/${s}`).then((res) => res.data.product).catch(() => null)))
          .then((list) => setRecent(list.filter(Boolean).map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            brand: p.brand,
            images: p.images,
            fromPrice: p.fromPrice,
            fromMrp: p.fromMrp,
            discountPercent: p.discountPercent,
            ratingAvg: p.ratingAvg,
            ratingCount: p.ratingCount,
            inStock: p.inStock,
            defaultSku: p.defaultSku,
            newArrival: p.newArrival,
            bestseller: p.bestseller,
          }))));
      } else setRecent([]);
    });
    api.get(`/products/${slug}/reviews`).then((r) => setReviews(r.data.reviews || []));
  }, [slug]);

  const variant = useMemo(() => product?.variants.find((v) => v.sku === sku), [product, sku]);
  const off = variant?.mrp > variant?.price ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100) : 0;
  const crumb = product?.collections?.[0];
  const extras = (product?.related || []).slice(0, 2);

  if (!product) return <Spinner />;

  async function add(buyNow = false) {
    try {
      await dispatch(addToCart({ productId: product.id, sku, qty })).unwrap();
      if (buyNow) window.location.href = '/checkout';
      else {
        dispatch(openCart());
        dispatch(showToast('Added to bag'));
      }
    } catch (e) {
      dispatch(showToast(e?.response?.data?.error || e.message || 'Failed'));
    }
  }

  async function toggleWishlist() {
    if (!user) {
      window.location.href = `/account/login?next=/products/${slug}`;
      return;
    }
    try {
      const { data } = await api.post(`/wishlist/${product.id}`);
      dispatch(showToast(data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist'));
    } catch {
      dispatch(showToast('Wishlist update failed'));
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    try {
      await api.post(`/products/${slug}/reviews`, reviewForm);
      dispatch(showToast('Review submitted for approval'));
      setReviewForm({ rating: 5, title: '', body: '' });
    } catch (err) {
      dispatch(showToast(err.response?.data?.error || 'Could not submit review'));
    }
  }

  return (
    <div>
      <Seo
        title={product.name}
        description={product.description?.slice(0, 155)}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          brand: product.brand?.name,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: variant?.price,
            availability: variant?.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          },
        }}
      />

      <section className="border-b border-[#e6d8c2] bg-[#fbf7f1]">
      <div className="container-pad py-8 lg:py-10">
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link to="/" className="hover:text-text">Home</Link>
        <span>/</span>
        {crumb?.slug && (
          <>
            <Link to={`/collections/${crumb.slug}`} className="hover:text-text">{crumb.name}</Link>
            <span>/</span>
          </>
        )}
        <span className="text-text">{product.name}</span>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-2 lg:items-stretch lg:gap-12">
        <div>
          <div className="lg:sticky lg:top-[4.5rem] lg:z-10">
          <div className="relative bg-[#f3f1ee]">
            <img
              src={product.images[img]?.url}
              alt={product.images[img]?.alt || product.name}
              className="aspect-[5/4] w-full object-cover"
            />
            {off > 0 && (
              <span className="absolute bottom-4 left-4 bg-[#c4a574] px-2 py-1 text-[11px] font-medium text-white">
                {off}% off
              </span>
            )}
            {product.images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => setImg((i) => (i - 1 + product.images.length) % product.images.length)}
                  className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-lg shadow"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => setImg((i) => (i + 1) % product.images.length)}
                  className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-lg shadow"
                >
                  ›
                </button>
              </>
            )}
          </div>
          {product.images.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {product.images.map((image, i) => (
                <button
                  key={image.url || i}
                  type="button"
                  onClick={() => setImg(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden border bg-white sm:h-[72px] sm:w-[72px] ${img === i ? 'border-[#c4a574]' : 'border-[#e7e1d8]'}`}
                >
                  <img src={image.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          </div>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-secondary">
            <Link to={`/brands/${product.brand?.slug}`}>{product.brand?.name}</Link>
          </p>
          <h1 className="mt-2 text-2xl font-semibold uppercase tracking-[0.04em] text-[#1c1a17] md:text-[28px]">
            {product.name}
          </h1>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-[26px] font-medium">{inr(variant?.price)}</span>
            {variant?.mrp > variant?.price && (
              <span className="text-lg text-[#b0a79c] line-through">{inr(variant.mrp)}</span>
            )}
            <button
              type="button"
              aria-label="Copy product link"
              className="ml-auto text-muted hover:text-text"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                dispatch(showToast('Link copied'));
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="18" cy="5" r="2.2" />
                <circle cx="6" cy="12" r="2.2" />
                <circle cx="18" cy="19" r="2.2" />
                <path d="m8 11 8-5M8 13l8 5" />
              </svg>
            </button>
          </div>
          <p className="mt-1 text-xs text-muted">
            ★ {Number(product.ratingAvg).toFixed(1)} · {product.ratingCount} reviews · Inclusive of taxes
          </p>

          {/* <div className="mt-5 flex flex-wrap gap-2">
            {[
              ['description', 'What is this product?'],
              ['notes', 'How does it smell?'],
              ['decants', 'What are decants?'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  document.getElementById('product-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="rounded-full border border-[#e4ddd2] px-3 py-1.5 text-xs text-[#3a322b] hover:border-[#c4a574]"
              >
                {label}
              </button>
            ))}
          </div> */}

          {product.variants.length > 1 && (
            <div className="mt-5">
              <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-muted">Size</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.sku}
                    type="button"
                    disabled={v.stock < 1}
                    onClick={() => setSku(v.sku)}
                    className={`border px-3 py-2 text-sm ${sku === v.sku ? 'border-[#1c1a17] bg-[#1c1a17] text-white' : 'border-[#e4ddd2] bg-white'} disabled:opacity-40`}
                  >
                    {v.sizeLabel}
                    <span className="ml-2 text-xs opacity-70">{inr(v.price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {variant?.stock < 1 && <p className="mt-2 text-sm text-accent">Sold out</p>}

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-12 items-center border border-[#e4ddd2] bg-white">
              <button type="button" className="px-3 text-lg" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
              <span className="min-w-8 text-center text-sm">{qty}</span>
              <button type="button" className="px-3 text-lg" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">+</button>
            </div>
            <button
              type="button"
              onClick={() => add(false)}
              disabled={!variant || variant.stock < 1}
              className="h-12 flex-1 bg-[#c4a574] text-sm font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#b8965f] disabled:opacity-50"
            >
              Add to cart
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <button type="button" className="text-secondary" onClick={toggleWishlist}>Save to wishlist</button>
            <button type="button" className="uppercase tracking-[0.14em] text-[#1c1a17]" onClick={() => add(true)} disabled={!variant || variant.stock < 1}>
              Buy now
            </button>
          </div>

          {extras.length > 0 && (
            <div className="mt-6 border border-[#e7e1d8] bg-white p-4">
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.18em]">Complete your order</p>
              <div className={`mt-4 grid gap-4 ${extras.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {extras.map((item) => (
                  <div key={item.id || item.slug} className="flex gap-3">
                    <img src={item.images?.[0]?.url} alt="" className="h-16 w-16 bg-[#f3f1ee] object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p className="mt-0.5 text-sm">{inr(item.fromPrice)}</p>
                      <Link to={`/products/${item.slug}`} className="mt-1 inline-block text-[11px] font-semibold uppercase tracking-[0.12em] text-secondary">
                        Shop now
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="mt-4 text-center text-[11px] uppercase tracking-[0.14em] text-muted">
            {pageCopy?.checkoutNote || 'Secure checkout · UPI · Cards · Netbanking'}
          </p>

          <div className="mt-4 border border-[#e7e1d8] bg-[#fbf9f6] p-4">
            <p className="text-sm font-semibold">{pageCopy?.authenticityTitle || '100% Authentic — Guaranteed'}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {pageCopy?.authenticityBody ||
                'Retail bottles are sealed. Decants are poured from authentic bottles. Every order is checked before it leaves the atelier.'}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 border border-[#e7e1d8] bg-white sm:grid-cols-3">
            {(pageCopy?.assurances || [
              { kicker: 'Payment', title: 'Partial COD', detail: 'Advance now, balance on delivery' },
              { kicker: 'Delivery', title: 'Fast dispatch', detail: 'Free shipping above ₹999' },
              { kicker: 'Assurance', title: '100% authentic', detail: 'Sealed bottles and honest decants' },
            ]).map((item, i) => (
              <div key={item.kicker || i} className={`px-3 py-3 text-center sm:py-4 ${i ? 'border-t border-[#e7e1d8] sm:border-l sm:border-t-0' : ''}`}>
                <p className="text-[10px] uppercase tracking-[0.16em] text-secondary">{item.kicker}</p>
                <p className="mt-1 text-xs font-semibold">{item.title}</p>
                <p className="mt-1 text-[11px] leading-snug text-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
      </section>

      <section id="product-details" className="scroll-mt-24 border-y border-[#e6d8c2] bg-[#efe2cc]">
      <div className="container-pad py-12 lg:py-16">
        <div className="flex gap-x-5 overflow-x-auto border-b border-[#e7e1d8] text-[11px] font-semibold uppercase tracking-[0.08em] sm:flex-wrap sm:gap-x-8 sm:text-[12px] sm:tracking-[0.14em]">
          {[
            ['description', 'Product description'],
            ['notes', 'Scent notes'],
            ['returns', 'Return & refund'],
            ['decants', 'About decants'],
            ['reviews', 'Reviews'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`shrink-0 pb-3 ${tab === id ? 'border-b-2 border-[#c4a574] text-[#c4a574]' : 'text-[#8a8178]'}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="py-8">
          {tab === 'description' && (
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-[0.16em]">About this product</h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-[#4c453e]">{product.description}</p>
                {product.bundleItems?.length > 0 && (
                  <ul className="mt-5 space-y-2 text-sm">
                    {product.bundleItems.map((item, i) => (
                      <li key={i} className="flex justify-between gap-3 border-b border-[#efe8dc] py-2">
                        <span>{item.name}</span>
                        <span className="text-muted">{item.sizeLabel}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-6 grid grid-cols-3 gap-3 text-center text-xs">
                  {[
                    ['Longevity', product.longevity],
                    ['Sillage', product.sillage],
                    ['Family', product.fragranceFamily],
                  ].map(([label, value]) => (
                    <div key={label} className="border border-[#e7e1d8] bg-white px-2 py-3">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p>
                      <p className="mt-1 font-medium">{value || '—'}</p>
                    </div>
                  ))}
                </div>
              </div>
              <img src={product.images[0]?.url} alt="" className="aspect-[4/3] w-full object-cover" />
            </div>
          )}
          {tab === 'notes' && (
            <div className="grid gap-4 md:grid-cols-3">
              {['top', 'heart', 'base'].map((k) => (
                <div key={k} className="border border-[#e7e1d8] bg-white p-5">
                  <h4 className="text-[11px] uppercase tracking-[0.16em] text-secondary">{k}</h4>
                  <p className="mt-3 text-sm leading-6">{(product.notes?.[k] || []).join(', ') || '—'}</p>
                </div>
              ))}
            </div>
          )}
          {tab === 'returns' && (
            <div className="max-w-2xl text-sm leading-7 text-[#4c453e]">
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-text">{pageCopy?.returnsTitle || 'Return & refund'}</h2>
              <p className="mt-4">
                {pageCopy?.returnsBody ||
                  'Unopened sealed bottles can be returned within 7 days of delivery. Decants and samples are made to order and are not returnable once shipped. Refunds go back to the original payment method after we receive the parcel.'}
              </p>
              <Link to={pageCopy?.returnsHref || '/pages/return-refund-policy'} className="mt-4 inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                Read the full policy
              </Link>
            </div>
          )}
          {tab === 'decants' && (
            <div>
              <div className="grid items-center gap-10 lg:grid-cols-2">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-[0.16em]">{pageCopy?.decantsTitle || 'What are decants?'}</h2>
                  <p className="mt-4 max-w-xl text-sm leading-7 text-[#4c453e]">
                    {pageCopy?.decantsBody ||
                      'Decants are small pours taken from authentic full bottles. They let you wear a fragrance on skin before you commit to a larger size, and they pack easily for travel.'}
                  </p>
                </div>
                <img src={product.images[img]?.url} alt="" className="aspect-[4/3] w-full object-cover" />
              </div>
              <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {(pageCopy?.decantPoints || [
                  { title: 'Test first', body: 'Wear the scent before you buy a full bottle.' },
                  { title: 'Travel friendly', body: 'Easy to carry in a bag or on a flight.' },
                  { title: 'Vibe check', body: 'Switch scents to match the evening.' },
                  { title: 'Spend less', body: 'Try a luxury perfume without the full-bottle price.' },
                ]).map((point) => (
                  <div key={point.title}>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.14em]">{point.title}</p>
                    <p className="mt-2 text-sm leading-6 text-muted">{point.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'reviews' && (
            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-4">
                {reviews.length === 0 && <p className="text-muted">No reviews yet.</p>}
                {reviews.map((r) => (
                  <div key={r._id} className="border-b border-border pb-4">
                    <p className="font-medium">{r.title || 'Review'} · {'★'.repeat(r.rating)}</p>
                    <p className="mt-1 text-sm text-muted">{r.body}</p>
                    <p className="mt-2 text-xs text-muted">{r.user?.name}</p>
                  </div>
                ))}
              </div>
              {user ? (
                <form onSubmit={submitReview} className="space-y-3 border border-border bg-surface p-4">
                  <h4 className="font-display text-2xl">Write a review</h4>
                  <select
                    className="w-full border border-border px-3 py-2"
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} stars
                      </option>
                    ))}
                  </select>
                  <input
                    className="w-full border border-border px-3 py-2"
                    placeholder="Title"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  />
                  <textarea
                    className="w-full border border-border px-3 py-2"
                    rows={4}
                    placeholder="Your experience"
                    value={reviewForm.body}
                    onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })}
                  />
                  <Button type="submit">Submit</Button>
                </form>
              ) : (
                <p className="text-muted">
                  <Link to="/account/login" className="text-secondary">
                    Login
                  </Link>{' '}
                  to write a review.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      </section>

      {product.related?.length > 0 && (
        <section className="bg-[#f7f2e8]">
          <div className="container-pad py-12 lg:py-16">
          <h2 className="mb-6 font-display text-3xl">You might also like</h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {product.related.map((p) => (
              <ProductCard key={p.id || p._id} product={p} />
            ))}
          </div>
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section className="bg-[#e6d7bc]">
          <div className="container-pad py-12 pb-24 lg:py-16 lg:pb-16">
          <h2 className="mb-6 font-display text-3xl">Recently viewed</h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {recent.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 p-3 backdrop-blur md:hidden">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-sm font-medium">{inr(variant?.price)}</p>
            <p className="text-xs text-muted">{variant?.sizeLabel}</p>
          </div>
          <Button className="ml-auto flex-1" onClick={() => add(false)} disabled={!variant || variant.stock < 1}>
            Add to bag
          </Button>
        </div>
      </div>
    </div>
  );
}
