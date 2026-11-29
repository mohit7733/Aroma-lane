import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { login, register } from '../store/authSlice';
import { mergeCart, fetchCart } from '../store/cartSlice';
import Seo from '../components/Seo';
import { Button, Input } from '../components/ui';

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    try {
      await dispatch(login(form)).unwrap();
      await dispatch(mergeCart());
      await dispatch(fetchCart());
      navigate(params.get('next') || '/account');
    } catch {
      setError('Invalid credentials');
    }
  }

  return (
    <div className="container-pad max-w-md py-14">
      <Seo title="Login" />
      <h1 className="font-display text-4xl">Welcome back</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <Input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p className="text-sm text-accent">{error}</p>}
        <Button type="submit" className="w-full">Login</Button>
      </form>
      <p className="mt-4 text-sm text-muted">
        New here? <Link to="/account/register" className="text-secondary">Create account</Link>
      </p>
    </div>
  );
}

export function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    try {
      await dispatch(register(form)).unwrap();
      await dispatch(mergeCart());
      navigate('/account');
    } catch (err) {
      setError(err.message || 'Could not register');
    }
  }

  return (
    <div className="container-pad max-w-md py-14">
      <Seo title="Register" />
      <h1 className="font-display text-4xl">Create account</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Input type="password" placeholder="Password (min 8)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p className="text-sm text-accent">{error}</p>}
        <Button type="submit" className="w-full">Register</Button>
      </form>
    </div>
  );
}
