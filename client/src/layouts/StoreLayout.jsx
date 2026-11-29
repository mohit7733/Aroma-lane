import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import QuickView from '../components/QuickView';
import Toast from '../components/Toast';
import { bootstrapAuth } from '../store/authSlice';
import { fetchCart } from '../store/cartSlice';
import { SiteProvider, useSiteContent } from '../lib/siteContent';

function StoreFrame() {
  const site = useSiteContent();
  return (
    <div className="min-h-screen">
      <Header announcement={site?.announcement || ''} />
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

export default function StoreLayout() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(bootstrapAuth());
    dispatch(fetchCart());
  }, [dispatch]);

  return (
    <SiteProvider>
      <StoreFrame />
    </SiteProvider>
  );
}
