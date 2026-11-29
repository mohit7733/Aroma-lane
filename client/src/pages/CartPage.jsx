import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { applyCoupon, updateCartItem } from '../store/cartSlice';
import { inr } from '../lib/api';
import Seo from '../components/Seo';
import { Button, EmptyState, Input } from '../components/ui';

export default function CartPage() {
  const cart = useSelector((s) => s.cart);
  const dispatch = useDispatch();
  const [code, setCode] = useState(cart.couponCode || '');

  if (!cart.items.length) {
    return (
      <div className="container-pad py-16">
        <EmptyState title="Your bag is empty">
          <Link to="/collections/bestsellers" className="text-secondary">
            Continue shopping
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container-pad py-10">
      <Seo title="Bag" />
      <h1 className="font-display text-4xl">Bag</h1>
      <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[1.4fr_0.8fr] lg:gap-10">
        <ul className="space-y-5">
          {cart.items.map((item) => (
            <li key={item.sku} className="flex gap-4 border-b border-border pb-5">
              <img src={item.image} alt="" className="h-28 w-24 object-cover" />
              <div className="flex-1">
                <p className="text-xs uppercase tracking-wider text-muted">{item.brand}</p>
                <Link to={`/products/${item.slug}`} className="font-medium">
                  {item.name}
                </Link>
                <p className="text-sm text-muted">{item.sizeLabel}</p>
                <div className="mt-3 flex items-center gap-3">
                  <button className="border px-2" onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: item.qty - 1 }))}>−</button>
                  <span>{item.qty}</span>
                  <button className="border px-2" onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: item.qty + 1 }))}>+</button>
                  <button className="ml-4 text-xs text-accent" onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: 0 }))}>
                    Remove
                  </button>
                  <span className="ml-auto font-medium">{inr(item.lineTotal)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="h-fit border border-border bg-surface p-5">
          <h2 className="font-display text-2xl">Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{inr(cart.summary.subtotal)}</span></div>
            <div className="flex justify-between"><span>Discount</span><span>-{inr(cart.summary.discount)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{inr(cart.summary.shipping)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{inr(cart.summary.tax)}</span></div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-medium">
              <span>Total</span><span>{inr(cart.summary.total)}</span>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" />
            <Button variant="outline" onClick={() => dispatch(applyCoupon(code))}>
              Apply
            </Button>
          </div>
          {cart.couponMessage && <p className="mt-2 text-xs text-secondary">{cart.couponMessage}</p>}
          <Link to="/checkout" className="mt-5 block">
            <Button className="w-full">Checkout</Button>
          </Link>
        </aside>
      </div>
    </div>
  );
}
