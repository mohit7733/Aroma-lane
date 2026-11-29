import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setQuickView } from '../store/uiSlice';
import { addToCart } from '../store/cartSlice';
import { openCart, showToast } from '../store/uiSlice';
import { inr } from '../lib/api';
import { Button } from './ui';

export default function QuickView() {
  const product = useSelector((s) => s.ui.quickView);
  const dispatch = useDispatch();
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4" onClick={() => dispatch(setQuickView(null))}>
      <div className="grid w-full max-w-3xl gap-6 bg-surface p-5 md:grid-cols-2" onClick={(e) => e.stopPropagation()}>
        <img src={product.images?.[0]?.url} alt={product.name} className="aspect-[4/5] object-cover" />
        <div>
          <button className="mb-4 text-sm text-muted" onClick={() => dispatch(setQuickView(null))}>
            Close
          </button>
          <p className="text-xs uppercase tracking-[0.18em] text-secondary">{product.brand?.name}</p>
          <h3 className="font-display text-3xl">{product.name}</h3>
          <p className="mt-3 text-lg">{inr(product.fromPrice)}</p>
          <div className="mt-6 flex gap-2">
            <Button
              onClick={async () => {
                try {
                  await dispatch(addToCart({ productId: product.id, sku: product.defaultSku, qty: 1 })).unwrap();
                  dispatch(setQuickView(null));
                  dispatch(openCart());
                } catch (e) {
                  dispatch(showToast(e.message || 'Failed'));
                }
              }}
            >
              Add to bag
            </Button>
            <Link to={`/products/${product.slug}`} onClick={() => dispatch(setQuickView(null))}>
              <Button variant="outline">Full details</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
