import { useLayoutEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import StoreLayout from './layouts/StoreLayout';
import HomePage from './pages/HomePage';
import CollectionPage from './pages/CollectionPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderPage from './pages/OrderPage';
import TrackPage from './pages/TrackPage';
import AccountPage, { WishlistPage } from './pages/AccountPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import {
  BrandPage,
  BrandsPage,
  ContactPage,
  PageView,
  SearchPage,
} from './pages/StaticPages';
import AdminApp from './pages/admin/AdminApp';

function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.scrollTop = 0;
    document.body.scrollTop = 0;
    root.style.scrollBehavior = previous;
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="collections/:slug" element={<CollectionPage />} />
          <Route path="products/:slug" element={<ProductPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="brands" element={<BrandsPage />} />
          <Route path="brands/:slug" element={<BrandPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="order/:orderNumber" element={<OrderPage />} />
          <Route path="track" element={<TrackPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="pages/:slug" element={<PageView />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="account/login" element={<LoginPage />} />
          <Route path="account/register" element={<RegisterPage />} />
          <Route path="account/wishlist" element={<WishlistPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
