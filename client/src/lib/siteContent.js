import { createContext, createElement, useContext, useEffect, useState } from 'react';
import api from './api';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [store, setStore] = useState(null);

  useEffect(() => {
    api.get('/cms/store').then((r) => setStore(r.data.store)).catch(() => {});
  }, []);

  return createElement(SiteContext.Provider, { value: store }, children);
}

export function useSiteContent() {
  return useContext(SiteContext);
}
