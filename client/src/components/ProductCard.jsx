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
    <article className="group flex h-full flex-col bg-[#faf6f1] px-2 pb-4 pt-2 text-center text-[#1c1a17] sm:px-3 sm:pb-6 sm:pt-3">
      <div className="relative bg-[#f3ece3] p-2.5">
        <span aria-hidden className="pointer-events-none absolute left-1.5 top-1.5 h-3.5 w-3.5 border-l border-t border-[#b8956a]" />
        <span aria-hidden className="pointer-events-none absolute right-1.5 top-1.5 h-3.5 w-3.5 border-r border-t border-[#b8956a]" />
        <span aria-hidden className="pointer-events-none absolute bottom-1.5 left-1.5 h-3.5 w-3.5 border-b border-l border-[#b8956a]" />
        <span aria-hidden className="pointer-events-none absolute bottom-1.5 right-1.5 h-3.5 w-3.5 border-b border-r border-[#b8956a]" />

        <Link to={`/products/${product.slug}`} className="relative block overflow-hidden">
          {product.images?.[0]?.url ? (
            <img
              src={product.images[0].url}
              alt={product.name}
              className="aspect-[3/4] w-full object-cover transition duration-[1200ms] ease-out group-hover:scale-[1.05]"
              loading="lazy"
            />
          ) : (
            <div className="flex aspect-[3/4] items-center justify-center text-[10px] uppercase tracking-[0.22em] !text-[#8a8178]">
              No image
            </div>
          )}
          {secondary && secondary !== product.images?.[0]?.url && (
            <img
              src={secondary}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-[1200ms] group-hover:opacity-100"
              loading="lazy"
            />
          )}
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
            {product.discountPercent > 0 && <Badge>{product.discountPercent}% off</Badge>}
            {product.newArrival && <Badge tone="soft">New</Badge>}
            {product.bestseller && <Badge tone="dark">Bestseller</Badge>}
            {!product.inStock && <Badge tone="dark">Sold out</Badge>}
          </div>
        </Link>
      </div>

      <div className="flex flex-1 flex-col items-center px-1 pt-3 sm:px-2 sm:pt-5">
        <p className="text-[9px] uppercase tracking-[0.16em] !text-[#a68456] sm:text-[10px] sm:tracking-[0.28em]">
          {product.brand?.name}
        </p>
        <Link
          to={`/products/${product.slug}`}
          className="mt-2 font-display text-lg leading-tight !text-[#1c1a17] transition duration-300 group-hover:!text-[#8d7344] sm:text-[1.65rem] sm:leading-none"
        >
          {product.name}
        </Link>
        <span aria-hidden className="mt-3 h-px w-10 bg-[#c4a574]" />
        <p className="mt-3 text-sm tracking-wide">
          <span className="!text-[#1c1a17]">{inr(product.fromPrice)}</span>
          {product.fromMrp > product.fromPrice && (
            <span className="ml-2 text-xs !text-[#a3988c] line-through">{inr(product.fromMrp)}</span>
          )}
        </p>
        {product.ratingCount > 0 && (
          <p className="mt-1.5 text-[11px] tracking-[0.12em] !text-[#8a8178]">
            <span className="!text-[#c4a574]">✦</span> {Number(product.ratingAvg).toFixed(1)} · {product.ratingCount} reviews
          </p>
        )}

        <div className="mt-auto flex flex-col items-center justify-center gap-2 pt-3 sm:flex-row sm:gap-4 sm:pt-4">
          <button
            type="button"
            onClick={quickAdd}
            disabled={!product.inStock}
            className="whitespace-nowrap rounded-full border border-[#c4a574] bg-transparent px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] !text-[#1c1a17] transition duration-300 hover:border-[#1c1a17] hover:bg-[#1c1a17] hover:!text-[#faf6f1] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add to bag
          </button>
          <button
            type="button"
            onClick={openQuickView}
            className="text-[10px] uppercase tracking-[0.14em] !text-[#8d7344] transition hover:underline hover:underline-offset-4"
          >
            View
          </button>
        </div>
      </div>
    </article>
  );
}
