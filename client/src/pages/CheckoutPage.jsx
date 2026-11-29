import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api, { inr } from '../lib/api';
import { fetchCart, setSamples } from '../store/cartSlice';
import Seo from '../components/Seo';
import { Button, Input } from '../components/ui';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/, '6-digit pincode'),
  paymentMethod: z.enum(['test', 'cod', 'razorpay']),
});

export default function CheckoutPage() {
  const cart = useSelector((s) => s.cart);
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [selectedSamples, setSelectedSamples] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      paymentMethod: 'test',
    },
  });

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setValue('name', user.name || '');
      setValue('email', user.email || '');
      setValue('phone', user.phone || '');
      const addr = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
      if (addr) {
        setValue('line1', addr.line1 || '');
        setValue('line2', addr.line2 || '');
        setValue('city', addr.city || '');
        setValue('state', addr.state || '');
        setValue('pincode', addr.pincode || '');
      }
    }
  }, [user, setValue]);

  function toggleSample(id) {
    setSelectedSamples((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, cart.sampleAllowance);
      dispatch(setSamples(next));
      return next;
    });
  }

  async function onSubmit(values) {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/checkout', {
        contact: { name: values.name, email: values.email, phone: values.phone },
        address: {
          name: values.name,
          phone: values.phone,
          line1: values.line1,
          line2: values.line2,
          city: values.city,
          state: values.state,
          pincode: values.pincode,
        },
        paymentMethod: values.paymentMethod,
      });
      await dispatch(fetchCart());
      navigate(`/order/${data.order.orderNumber}`);
    } catch (e) {
      setError(e.response?.data?.error || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  }

  if (!cart.items.length) {
    return <div className="container-pad py-16 text-center">Your bag is empty.</div>;
  }

  return (
    <div className="container-pad py-10">
      <Seo title="Checkout" />
      <h1 className="font-display text-4xl">Checkout</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <h2 className="font-display text-2xl">Contact & delivery</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <Input placeholder="Full name" {...register('name')} />
              {errors.name && <p className="text-xs text-accent">{errors.name.message}</p>}
            </div>
            <div>
              <Input placeholder="Email" {...register('email')} />
              {errors.email && <p className="text-xs text-accent">{errors.email.message}</p>}
            </div>
            <div>
              <Input placeholder="Phone" {...register('phone')} />
              {errors.phone && <p className="text-xs text-accent">{errors.phone.message}</p>}
            </div>
            <div>
              <Input placeholder="Pincode" {...register('pincode')} />
              {errors.pincode && <p className="text-xs text-accent">{errors.pincode.message}</p>}
            </div>
          </div>
          <Input placeholder="Address line 1" {...register('line1')} />
          <Input placeholder="Address line 2" {...register('line2')} />
          <div className="grid gap-3 md:grid-cols-2">
            <Input placeholder="City" {...register('city')} />
            <Input placeholder="State" {...register('state')} />
          </div>

          {cart.samplesEligible && (
            <div className="border border-border p-4">
              <h3 className="font-medium">Complimentary samples</h3>
              <p className="mt-1 text-sm text-muted">Choose up to {cart.sampleAllowance}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {cart.availableSamples.map((s) => (
                  <label key={s.id} className="flex items-center gap-3 border border-border p-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedSamples.includes(s.id)}
                      onChange={() => toggleSample(s.id)}
                    />
                    {s.image && <img src={s.image} alt="" className="h-10 w-8 object-cover" />}
                    {s.name}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="border border-border p-4">
            <h3 className="font-medium">Payment</h3>
            <div className="mt-3 space-y-2 text-sm">
              <label className="flex items-center gap-2">
                <input type="radio" value="test" {...register('paymentMethod')} /> Test payment (dev)
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" value="cod" {...register('paymentMethod')} /> Partial COD
              </label>
              <label className="flex items-center gap-2 opacity-60">
                <input type="radio" value="razorpay" {...register('paymentMethod')} /> Razorpay (needs keys)
              </label>
            </div>
          </div>
          {error && <p className="text-sm text-accent">{error}</p>}
          <Button type="submit" disabled={loading}>{loading ? 'Placing…' : 'Place order'}</Button>
        </div>

        <aside className="h-fit border border-border bg-surface p-5">
          <h2 className="font-display text-2xl">Order summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {cart.items.map((i) => (
              <li key={i.sku} className="flex justify-between gap-3">
                <span>{i.name} × {i.qty}</span>
                <span>{inr(i.lineTotal)}</span>
              </li>
            ))}
            {cart.samples.map((s) => (
              <li key={s.sku} className="flex justify-between text-secondary">
                <span>{s.name} (sample)</span>
                <span>Free</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1 border-t border-border pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{inr(cart.summary.subtotal)}</span></div>
            <div className="flex justify-between"><span>Discount</span><span>-{inr(cart.summary.discount)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{inr(cart.summary.shipping)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{inr(cart.summary.tax)}</span></div>
            <div className="flex justify-between pt-2 text-base font-medium">
              <span>Total</span><span>{inr(cart.summary.total)}</span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
