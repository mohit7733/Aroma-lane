import axios from 'axios';

const API_ORIGIN = 'https://aroma-lane.onrender.com/api';

const api = axios.create({
  baseURL: API_ORIGIN,
});

api.interceptors.request.use((config) => {
  const access = localStorage.getItem('al_access');
  const cart = localStorage.getItem('al_cart');
  if (access) config.headers.Authorization = `Bearer ${access}`;
  if (cart) config.headers['x-cart-token'] = cart;
  return config;
});

api.interceptors.response.use(
  (res) => {
    const token = res.headers['x-cart-token'];
    if (token) localStorage.setItem('al_cart', token);
    return res;
  },
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry && localStorage.getItem('al_refresh')) {
      original._retry = true;
      try {
        const { data } = await axios.post(`${API_ORIGIN}/auth/refresh`, {
          refreshToken: localStorage.getItem('al_refresh'),
        });
        localStorage.setItem('al_access', data.accessToken);
        localStorage.setItem('al_refresh', data.refreshToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.removeItem('al_access');
        localStorage.removeItem('al_refresh');
      }
    }
    return Promise.reject(error);
  }
);

export default api;

export function inr(n) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}
