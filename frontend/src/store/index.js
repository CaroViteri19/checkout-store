import { configureStore } from '@reduxjs/toolkit';
import checkoutReducer from './checkoutSlice';
import productsReducer from './productsSlice';
import { loadCheckout, saveCheckout } from './storage';

export function createStore() {
  const store = configureStore({
    reducer: { products: productsReducer, checkout: checkoutReducer },
    preloadedState: { checkout: loadCheckout() },
  });

  // Cada vez que cambia el estado, se guarda el progreso del pago.
  store.subscribe(() => saveCheckout(store.getState().checkout));
  return store;
}
