import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import QuickView from '../components/QuickView';
import Toast from '../components/Toast';
import api from '../lib/api';
import { bootstrapAuth } from '../store/authSlice';
import { fetchCart } from '../store/cartSlice';

export default function StoreLayout() {
  const dispatch = useDispatch();
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    dispatch(bootstrapAuth());
    dispatch(fetchCart());
    api.get('/cms/home').then((r) => setAnnouncement(r.data.announcement || ''));
  }, [dispatch]);

  return (
    <div className="min-h-screen">
      <Header announcement={announcement} />
      <main>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <QuickView />
      <Toast />
    </div>
  );
}
