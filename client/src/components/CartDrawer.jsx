import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { closeCart } from '../store/uiSlice';
import { updateCartItem } from '../store/cartSlice';
import { inr } from '../lib/api';
import { Button } from './ui';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const { cartOpen } = useSelector((s) => s.ui);
  const cart = useSelector((s) => s.cart);
  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40" onClick={() => dispatch(closeCart())}>
      <aside
        className="drawer-enter ml-auto flex h-full w-full max-w-md flex-col bg-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="font-display text-2xl">Your bag</h3>
          <button onClick={() => dispatch(closeCart())}>Close</button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.items.length === 0 ? (
            <p className="text-muted">Your bag is empty.</p>
          ) : (
            <ul className="space-y-4">
              {cart.items.map((item) => (
                <li key={item.sku} className="flex gap-3 border-b border-border/70 pb-4">
                  <img src={item.image} alt="" className="h-24 w-20 object-cover" />
                  <div className="flex-1">
                    <p className="text-xs uppercase tracking-wider text-muted">{item.brand}</p>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted">{item.sizeLabel}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        className="h-7 w-7 border border-border"
                        onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: item.qty - 1 }))}
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        className="h-7 w-7 border border-border"
                        onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: item.qty + 1 }))}
                      >
                        +
                      </button>
                      <span className="ml-auto font-medium">{inr(item.lineTotal)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-border px-5 py-4">
          <div className="mb-2 flex justify-between text-sm">
            <span>Subtotal</span>
            <span>{inr(cart.summary.subtotal)}</span>
          </div>
          <p className="mb-4 text-xs text-muted">
            Free shipping above {inr(cart.freeShippingThreshold)}
          </p>
          <Link to="/cart" onClick={() => dispatch(closeCart())}>
            <Button className="mb-2 w-full">View bag</Button>
          </Link>
          <Link to="/checkout" onClick={() => dispatch(closeCart())}>
            <Button variant="secondary" className="w-full" disabled={!cart.items.length}>
              Checkout
            </Button>
          </Link>
        </div>
      </aside>
    </div>
  );
}
