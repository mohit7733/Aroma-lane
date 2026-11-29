import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../lib/api';

export const fetchCart = createAsyncThunk('cart/fetch', async () => {
  const { data } = await api.get('/cart');
  return data;
});

export const addToCart = createAsyncThunk('cart/add', async ({ productId, sku, qty = 1 }) => {
  const { data } = await api.post('/cart/items', { productId, sku, qty });
  return data;
});

export const updateCartItem = createAsyncThunk('cart/update', async ({ sku, qty }) => {
  const { data } = await api.patch(`/cart/items/${sku}`, { qty });
  return data;
});

export const applyCoupon = createAsyncThunk('cart/coupon', async (code) => {
  const { data } = await api.post('/cart/coupon', { code });
  return data;
});

export const setSamples = createAsyncThunk('cart/samples', async (sampleIds) => {
  const { data } = await api.post('/cart/samples', { sampleIds });
  return data;
});

export const mergeCart = createAsyncThunk('cart/merge', async () => {
  const { data } = await api.post('/cart/merge');
  return data;
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    samples: [],
    availableSamples: [],
    summary: { subtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0 },
    couponCode: '',
    couponMessage: '',
    samplesEligible: false,
    sampleAllowance: 2,
    sampleThreshold: 2000,
    freeShippingThreshold: 999,
    status: 'idle',
  },
  reducers: {},
  extraReducers: (builder) => {
    const set = (state, action) => Object.assign(state, action.payload, { status: 'ready' });
    builder
      .addCase(fetchCart.fulfilled, set)
      .addCase(addToCart.fulfilled, set)
      .addCase(updateCartItem.fulfilled, set)
      .addCase(applyCoupon.fulfilled, set)
      .addCase(setSamples.fulfilled, set)
      .addCase(mergeCart.fulfilled, set);
  },
});

export default cartSlice.reducer;
