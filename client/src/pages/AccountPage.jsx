import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { inr } from '../lib/api';
import { logout, setUser } from '../store/authSlice';
import Seo from '../components/Seo';
import { Button, Input, Spinner } from '../components/ui';
import ProductCard from '../components/ProductCard';

export default function AccountPage() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [address, setAddress] = useState({ label: 'Home', name: '', phone: '', line1: '', city: '', state: '', pincode: '', isDefault: true });

  useEffect(() => {
    if (!user) return;
    api.get('/orders').then((r) => setOrders(r.data.orders || []));
    api.get('/wishlist').then((r) => setWishlist(r.data.products || []));
  }, [user]);

  if (!user) return <Navigate to="/account/login" replace />;

  async function saveAddress(e) {
    e.preventDefault();
    const { data } = await api.post('/auth/addresses', address);
    dispatch(setUser(data.user));
    setTab('addresses');
  }

  return (
    <div className="container-pad py-10">
      <Seo title="Account" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Hello, {user.name}</h1>
          <p className="text-muted">{user.email}</p>
        </div>
        <Button variant="outline" onClick={() => dispatch(logout())}>Logout</Button>
      </div>
      <div className="mt-8 flex gap-4 text-sm">
        {['orders', 'wishlist', 'addresses'].map((t) => (
          <button key={t} className={`capitalize ${tab === t ? 'text-secondary' : 'text-muted'}`} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="mt-6 space-y-3">
          {orders.length === 0 && <p className="text-muted">No orders yet.</p>}
          {orders.map((o) => (
            <Link key={o._id} to={`/order/${o.orderNumber}`} className="flex justify-between border border-border bg-surface p-4">
              <div>
                <p className="font-medium">{o.orderNumber}</p>
                <p className="text-sm text-muted">{o.status} · {new Date(o.createdAt).toLocaleDateString()}</p>
              </div>
              <p>{inr(o.total)}</p>
            </Link>
          ))}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-4">
          {wishlist.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
          {!wishlist.length && <p className="text-muted">Wishlist is empty.</p>}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div className="space-y-3">
            {user.addresses?.map((a) => (
              <div key={a._id} className="border border-border p-4 text-sm">
                <p className="font-medium">{a.label} {a.isDefault ? '(default)' : ''}</p>
                <p>{a.line1}</p>
                <p>{a.city}, {a.state} {a.pincode}</p>
              </div>
            ))}
          </div>
          <form onSubmit={saveAddress} className="space-y-3 border border-border bg-surface p-4">
            <h3 className="font-display text-2xl">Add address</h3>
            {['name', 'phone', 'line1', 'city', 'state', 'pincode'].map((k) => (
              <Input
                key={k}
                placeholder={k}
                value={address[k] || ''}
                onChange={(e) => setAddress({ ...address, [k]: e.target.value })}
              />
            ))}
            <Button type="submit">Save</Button>
          </form>
        </div>
      )}
    </div>
  );
}

export function WishlistPage() {
  const user = useSelector((s) => s.auth.user);
  const [products, setProducts] = useState(null);
  useEffect(() => {
    if (user) api.get('/wishlist').then((r) => setProducts(r.data.products || []));
  }, [user]);
  if (!user) return <Navigate to="/account/login?next=/account/wishlist" replace />;
  if (!products) return <Spinner />;
  return (
    <div className="container-pad py-10">
      <h1 className="font-display text-4xl">Wishlist</h1>
      <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
