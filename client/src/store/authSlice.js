import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../lib/api';

export const bootstrapAuth = createAsyncThunk('auth/bootstrap', async () => {
  if (!localStorage.getItem('al_access')) return null;
  const { data } = await api.get('/auth/me');
  return data.user;
});

export const login = createAsyncThunk('auth/login', async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  localStorage.setItem('al_access', data.accessToken);
  localStorage.setItem('al_refresh', data.refreshToken);
  return data.user;
});

export const register = createAsyncThunk('auth/register', async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  localStorage.setItem('al_access', data.accessToken);
  localStorage.setItem('al_refresh', data.refreshToken);
  return data.user;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, status: localStorage.getItem('al_access') ? 'loading' : 'ready', error: null },
  reducers: {
    logout(state) {
      state.user = null;
      localStorage.removeItem('al_access');
      localStorage.removeItem('al_refresh');
    },
    setUser(state, action) {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'ready';
      })
      .addCase(bootstrapAuth.rejected, (state) => {
        state.user = null;
        state.status = 'ready';
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.error = action.error.message;
        state.status = 'ready';
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'ready';
      });
  },
});

export const { logout, setUser } = authSlice.actions;
export default authSlice.reducer;
