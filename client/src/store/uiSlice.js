import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    cartOpen: false,
    mobileNavOpen: false,
    toast: null,
    quickView: null,
  },
  reducers: {
    openCart(state) {
      state.cartOpen = true;
    },
    closeCart(state) {
      state.cartOpen = false;
    },
    toggleMobileNav(state) {
      state.mobileNavOpen = !state.mobileNavOpen;
    },
    closeMobileNav(state) {
      state.mobileNavOpen = false;
    },
    showToast(state, action) {
      state.toast = action.payload;
    },
    clearToast(state) {
      state.toast = null;
    },
    setQuickView(state, action) {
      state.quickView = action.payload;
    },
  },
});

export const {
  openCart,
  closeCart,
  toggleMobileNav,
  closeMobileNav,
  showToast,
  clearToast,
  setQuickView,
} = uiSlice.actions;
export default uiSlice.reducer;
