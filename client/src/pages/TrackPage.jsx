import { useState } from 'react';
import api from '../lib/api';
import Seo from '../components/Seo';
import { Button, Input } from '../components/ui';

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.get('/track', { params: { orderNumber, phone } });
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err.response?.data?.error || 'Not found');
    }
  }

  return (
    <div className="container-pad max-w-xl py-14">
      <Seo title="Track order" />
      <h1 className="font-display text-4xl">Track order</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <Input placeholder="Order number" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} />
        <Input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Button type="submit">Track</Button>
      </form>
      {error && <p className="mt-4 text-accent">{error}</p>}
      {result && (
        <div className="mt-8 border border-border bg-surface p-5">
          <p className="font-medium">{result.orderNumber}</p>
          <p className="mt-1 text-sm">Status: {result.status}</p>
          {result.trackingNumber && (
            <p className="mt-1 text-sm text-muted">{result.carrier}: {result.trackingNumber}</p>
          )}
          <ol className="mt-4 space-y-2 border-l border-border pl-4 text-sm">
            {result.timeline.map((t, i) => (
              <li key={i}>
                <p className="font-medium">{t.status}</p>
                <p className="text-muted">{t.note} · {new Date(t.at).toLocaleString()}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
