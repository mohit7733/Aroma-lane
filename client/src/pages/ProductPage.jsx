import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { inr } from '../lib/api';
import ProductCard from '../components/ProductCard';
import Seo from '../components/Seo';
import { Button, Spinner } from '../components/ui';
import { addToCart } from '../store/cartSlice';
import { openCart, showToast } from '../store/uiSlice';

function pushRecent(slug) {
  const key = 'al_recent';
  const prev = JSON.parse(localStorage.getItem(key) || '[]').filter((s) => s !== slug);
  localStorage.setItem(key, JSON.stringify([slug, ...prev].slice(0, 8)));
}

export default function ProductPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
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
    <div className="container-pad py-10">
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

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden bg-[#efe8dc]">
            <img
              src={product.images[img]?.url}
              alt={product.name}
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <div className="mt-3 flex gap-2">
            {product.images.map((image, i) => (
              <button key={i} onClick={() => setImg(i)} className={`h-20 w-16 overflow-hidden border ${img === i ? 'border-secondary' : 'border-transparent'}`}>
                <img src={image.url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-secondary">
            <Link to={`/brands/${product.brand?.slug}`}>{product.brand?.name}</Link>
          </p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl">{product.name}</h1>
          <p className="mt-2 text-sm text-muted">
            ★ {Number(product.ratingAvg).toFixed(1)} · {product.ratingCount} reviews
          </p>
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-medium">{inr(variant?.price)}</span>
            {variant?.mrp > variant?.price && (
              <>
                <span className="text-muted line-through">{inr(variant.mrp)}</span>
                <span className="text-sm text-accent">
                  {Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)}% off
                </span>
              </>
            )}
          </div>
          <p className="mt-2 text-sm text-muted">
            {product.concentration} · {product.gender} · Inclusive of taxes
          </p>

          <div className="mt-8">
            <p className="mb-3 text-xs uppercase tracking-[0.16em]">Size</p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.sku}
                  disabled={v.stock < 1}
                  onClick={() => setSku(v.sku)}
                  className={`border px-3 py-2 text-sm ${sku === v.sku ? 'border-primary bg-primary text-white' : 'border-border'} disabled:opacity-40`}
                >
                  {v.sizeLabel}
                  <span className="ml-2 text-xs opacity-70">{inr(v.price)}</span>
                </button>
              ))}
            </div>
            {variant?.stock < 1 && <p className="mt-2 text-sm text-accent">Sold out</p>}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center border border-border">
              <button className="px-3 py-2" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span className="px-3">{qty}</span>
              <button className="px-3 py-2" onClick={() => setQty((q) => q + 1)}>+</button>
            </div>
            <Button onClick={() => add(false)} disabled={!variant || variant.stock < 1}>
              Add to bag
            </Button>
            <Button variant="secondary" onClick={() => add(true)} disabled={!variant || variant.stock < 1}>
              Buy now
            </Button>
          </div>
          <button className="mt-4 text-sm text-secondary" onClick={toggleWishlist}>
            ♥ Wishlist
          </button>

          <div className="mt-6 grid gap-2 border border-border bg-surface p-4 text-xs text-muted sm:grid-cols-3">
            <p><span className="font-medium text-text">Free shipping</span> above ₹999</p>
            <p><span className="font-medium text-text">Partial COD</span> available at checkout</p>
            <p><span className="font-medium text-text">Authentic</span> sealed bottles &amp; honest decants</p>
          </div>

          {product.bundleItems?.length > 0 && (
            <div className="mt-6 border border-border bg-surface p-4">
              <h3 className="text-xs uppercase tracking-[0.16em] text-secondary">In this set</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {product.bundleItems.map((item, i) => (
                  <li key={i} className="flex justify-between gap-3">
                    <span>{item.name}</span>
                    <span className="text-muted">{item.sizeLabel}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 grid grid-cols-3 gap-3 border border-border p-4 text-center text-xs">
            <div>
              <p className="font-medium">Longevity</p>
              <p className="mt-1 text-muted">{product.longevity || '—'}</p>
            </div>
            <div>
              <p className="font-medium">Sillage</p>
              <p className="mt-1 text-muted">{product.sillage || '—'}</p>
            </div>
            <div>
              <p className="font-medium">Family</p>
              <p className="mt-1 text-muted">{product.fragranceFamily || '—'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <div className="flex gap-6 border-b border-border text-sm">
          {['description', 'notes', 'reviews'].map((t) => (
            <button
              key={t}
              className={`pb-3 capitalize ${tab === t ? 'border-b-2 border-primary' : 'text-muted'}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="py-6">
          {tab === 'description' && <p className="max-w-3xl leading-relaxed text-muted">{product.description}</p>}
          {tab === 'notes' && (
            <div className="grid gap-4 md:grid-cols-3">
              {['top', 'heart', 'base'].map((k) => (
                <div key={k} className="border border-border bg-surface p-4">
                  <h4 className="text-xs uppercase tracking-[0.16em] text-secondary">{k}</h4>
                  <p className="mt-2">{(product.notes?.[k] || []).join(', ') || '—'}</p>
                </div>
              ))}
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

      {product.related?.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-6 font-display text-3xl">You might also like</h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {product.related.map((p) => (
              <ProductCard key={p.id || p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section className="mt-10 pb-20 md:pb-0">
          <h2 className="mb-6 font-display text-3xl">Recently viewed</h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {recent.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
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
