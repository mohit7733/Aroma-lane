import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { inr } from '../lib/api';
import Seo from '../components/Seo';
import { Spinner } from '../components/ui';

export default function OrderPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${orderNumber}`).then((r) => setOrder(r.data.order));
  }, [orderNumber]);

  if (!order) return <Spinner />;

  return (
    <div className="container-pad py-16 text-center">
      <Seo title={`Order ${order.orderNumber}`} />
      <p className="text-xs uppercase tracking-[0.2em] text-secondary">Confirmed</p>
      <h1 className="mt-3 font-display text-4xl">Thank you</h1>
      <p className="mt-3 text-muted">Order {order.orderNumber} · {inr(order.total)}</p>
      <p className="mt-2 text-sm">Status: {order.status}</p>
      <ul className="mx-auto mt-8 max-w-md space-y-2 text-left text-sm">
        {order.items.map((i, idx) => (
          <li key={idx} className="flex justify-between border-b border-border py-2">
            <span>{i.name} ({i.sizeLabel}) × {i.qty}</span>
            <span>{i.isSample ? 'Free' : inr(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex justify-center gap-4">
        <Link to="/track" className="text-secondary">Track order</Link>
        <Link to="/collections/bestsellers">Continue shopping</Link>
      </div>
    </div>
  );
}
