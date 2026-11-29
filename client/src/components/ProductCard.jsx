import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { openCart, setQuickView, showToast } from '../store/uiSlice';
import { inr } from '../lib/api';
import { Badge } from './ui';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const secondary = product.images?.[1]?.url || product.images?.[0]?.url;

  async function quickAdd(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock || !product.defaultSku) {
      dispatch(showToast('Out of stock'));
      return;
    }
    try {
      await dispatch(addToCart({ productId: product.id, sku: product.defaultSku, qty: 1 })).unwrap();
      dispatch(openCart());
      dispatch(showToast('Added to bag'));
    } catch (err) {
      dispatch(showToast(err.message || 'Could not add'));
    }
  }

  function openQuickView(e) {
    e.preventDefault();
    e.stopPropagation();
    dispatch(setQuickView(product));
  }

  return (
    <article className="group">
      <div className="relative overflow-hidden bg-[#efe8dc]">
        <Link to={`/products/${product.slug}`} className="block aspect-[4/5]">
          {product.images?.[0]?.url ? (
            <img
              src={product.images[0].url}
              alt={product.name}
              className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.14em] text-muted">
              No image
            </div>
          )}
          {secondary && secondary !== product.images?.[0]?.url && (
            <img
              src={secondary}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 ease-out group-hover:opacity-100"
              loading="lazy"
            />
          )}
        </Link>

        {/* Soft vignette so actions stay readable */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-black/45 via-black/10 to-transparent opacity-80 transition duration-500 group-hover:opacity-100 max-md:opacity-100"
        />

        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1">
          {product.discountPercent > 0 && <Badge>{product.discountPercent}% off</Badge>}
          {product.newArrival && <Badge tone="soft">New</Badge>}
          {product.bestseller && <Badge tone="dark">Bestseller</Badge>}
          {!product.inStock && <Badge tone="dark">Sold out</Badge>}
        </div>

        <div className="product-card-actions absolute inset-x-3 bottom-3 z-20 flex gap-px overflow-hidden border border-white/25 bg-white/10 shadow-[0_8px_28px_rgba(0,0,0,0.22)] backdrop-blur-md translate-y-3 opacity-0 transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100">
          <button
            type="button"
            onClick={quickAdd}
            disabled={!product.inStock}
            className="relative flex-[1.85] overflow-hidden bg-[#111]/92 py-[11px] text-center text-[10px] font-medium uppercase tracking-[0.24em] !text-white transition duration-300 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span className="relative z-10">Quick add</span>
          </button>
          <button
            type="button"
            onClick={openQuickView}
            className="flex-1 bg-[#fffdf9]/92 py-[11px] text-center text-[10px] font-medium uppercase tracking-[0.24em] !text-[#111] transition duration-300 hover:bg-secondary hover:!text-white"
          >
            View
          </button>
        </div>
      </div>

      <div className="pt-4">
        <p className="text-[10px] uppercase tracking-[0.22em] text-secondary/80">{product.brand?.name}</p>
        <Link
          to={`/products/${product.slug}`}
          className="mt-1.5 block font-display text-lg leading-snug tracking-[0.01em] transition group-hover:text-secondary"
        >
          {product.name}
        </Link>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-sm font-medium tracking-wide">{inr(product.fromPrice)}</span>
          {product.fromMrp > product.fromPrice && (
            <span className="text-xs text-muted line-through">{inr(product.fromMrp)}</span>
          )}
        </div>
        {product.ratingCount > 0 && (
          <p className="mt-1.5 text-[11px] tracking-wide text-muted">
            ★ {Number(product.ratingAvg).toFixed(1)} · {product.ratingCount}
          </p>
        )}
      </div>
    </article>
  );
}
