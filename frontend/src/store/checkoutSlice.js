import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { createTransaction, getTransaction } from '../api/backend';
import { tokenizeCard } from '../api/cardToken';
import { getCardBrand, onlyDigits } from '../utils/card';

// Pasos del proceso: product -> form -> summary -> result -> product
export const initialState = {
  step: 'product',
  productId: null,
  quantity: 1,
  customer: { fullName: '', email: '', phone: '' },
  delivery: { address: '', city: '' },
  card: null, // { token, brand, last4 } — nunca el número completo ni el CVC
  transaction: null,
  loading: false,
  error: null,
};

// Paso 2 -> 3: convierte la tarjeta en token y guarda los datos del cliente.
export const submitCheckoutForm = createAsyncThunk('checkout/submitForm', async (form) => {
  const number = onlyDigits(form.cardNumber);
  const token = await tokenizeCard({
    number,
    cvc: form.cvc,
    expMonth: form.expMonth,
    expYear: form.expYear,
    holder: form.cardHolder.trim(),
  });
  return {
    customer: { fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone },
    delivery: { address: form.address.trim(), city: form.city.trim() },
    card: { token, brand: getCardBrand(number), last4: number.slice(-4) },
  };
});

// Paso 3 -> 4: crea la transacción en el backend.
export const payOrder = createAsyncThunk('checkout/pay', (_, { getState }) => {
  const { checkout } = getState();
  if (!checkout.card) {
    throw new Error('Vuelve a ingresar los datos de la tarjeta');
  }
  return createTransaction({
    productId: checkout.productId,
    quantity: checkout.quantity,
    customer: checkout.customer,
    delivery: checkout.delivery,
    cardToken: checkout.card.token,
    installments: 1,
  });
});

// Paso 4: consulta el estado de la transacción mientras siga en PENDING.
export const refreshTransaction = createAsyncThunk('checkout/refresh', (id) =>
  getTransaction(id),
);

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    startCheckout(state, action) {
      state.productId = action.payload.productId;
      state.quantity = action.payload.quantity;
      state.step = 'form';
      state.error = null;
    },
    goToStep(state, action) {
      state.step = action.payload;
      state.error = null;
    },
    resetCheckout() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitCheckoutForm.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitCheckoutForm.fulfilled, (state, action) => {
        state.loading = false;
        state.customer = action.payload.customer;
        state.delivery = action.payload.delivery;
        state.card = action.payload.card;
        state.step = 'summary';
      })
      .addCase(submitCheckoutForm.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(payOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(payOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.transaction = action.payload;
        state.card = null; // el token ya se usó, no se guarda más
        state.step = 'result';
      })
      .addCase(payOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(refreshTransaction.fulfilled, (state, action) => {
        state.transaction = action.payload;
      });
  },
});

export const { startCheckout, goToStep, resetCheckout } = checkoutSlice.actions;
export default checkoutSlice.reducer;
