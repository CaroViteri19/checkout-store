import { initialState } from './checkoutSlice';

// Guarda el progreso del cliente en localStorage para recuperarlo si recarga la página.
const KEY = 'checkout';

export function loadCheckout() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (!saved) return initialState;
    // loading y error no se recuperan: siempre arrancan limpios.
    return { ...initialState, ...saved, loading: false, error: null };
  } catch {
    return initialState;
  }
}

export function saveCheckout(checkout) {
  try {
    const { loading, error, ...data } = checkout;
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Si el navegador no permite guardar, la app sigue funcionando igual.
  }
}
