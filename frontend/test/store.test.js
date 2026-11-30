import * as backend from '../src/api/backend';
import * as cardToken from '../src/api/cardToken';
import { createStore } from '../src/store';
import reducer, {
  goToStep,
  initialState,
  payOrder,
  refreshTransaction,
  resetCheckout,
  startCheckout,
  submitCheckoutForm,
} from '../src/store/checkoutSlice';
import { fetchProducts } from '../src/store/productsSlice';
import { loadCheckout, saveCheckout } from '../src/store/storage';

jest.mock('../src/api/backend');
jest.mock('../src/api/cardToken');

const form = {
  cardNumber: '4242 4242 4242 4242',
  cardHolder: ' Ana Pérez ',
  expMonth: '12',
  expYear: '35',
  cvc: '123',
  fullName: 'Ana Pérez',
  email: 'ana@mail.com',
  phone: '3001234567',
  address: 'Calle 1',
  city: 'Bogotá',
};

beforeEach(() => {
  localStorage.clear();
  jest.resetAllMocks();
});

describe('checkoutSlice (reducers)', () => {
  it('inicia el pago de un producto', () => {
    const state = reducer(initialState, startCheckout({ productId: 2, quantity: 3 }));
    expect(state).toEqual(expect.objectContaining({ step: 'form', productId: 2, quantity: 3 }));
  });

  it('cambia de paso y reinicia', () => {
    const state = reducer(initialState, goToStep('summary'));
    expect(state.step).toBe('summary');
    expect(reducer(state, resetCheckout())).toEqual(initialState);
  });
});

describe('checkoutSlice (acciones asíncronas)', () => {
  it('convierte la tarjeta en token y pasa al resumen', async () => {
    cardToken.tokenizeCard.mockResolvedValue('tok_1');
    const store = createStore();

    await store.dispatch(submitCheckoutForm(form));

    const { checkout } = store.getState();
    expect(checkout.step).toBe('summary');
    expect(checkout.card).toEqual({ token: 'tok_1', brand: 'VISA', last4: '4242' });
    expect(checkout.delivery).toEqual({ address: 'Calle 1', city: 'Bogotá' });
    expect(cardToken.tokenizeCard).toHaveBeenCalledWith(
      expect.objectContaining({ number: '4242424242424242', holder: 'Ana Pérez' }),
    );
  });

  it('guarda el error si la tarjeta no se pudo validar', async () => {
    cardToken.tokenizeCard.mockRejectedValue(new Error('Tarjeta inválida'));
    const store = createStore();

    await store.dispatch(submitCheckoutForm(form));

    expect(store.getState().checkout.error).toBe('Tarjeta inválida');
    expect(store.getState().checkout.loading).toBe(false);
  });

  it('paga y pasa al resultado sin guardar el token', async () => {
    cardToken.tokenizeCard.mockResolvedValue('tok_1');
    backend.createTransaction.mockResolvedValue({ id: 'tx-1', status: 'PENDING' });
    const store = createStore();
    store.dispatch(startCheckout({ productId: 1, quantity: 2 }));
    await store.dispatch(submitCheckoutForm(form));

    await store.dispatch(payOrder());

    expect(backend.createTransaction).toHaveBeenCalledWith(
      expect.objectContaining({ productId: 1, quantity: 2, cardToken: 'tok_1', installments: 1 }),
    );
    const { checkout } = store.getState();
    expect(checkout.step).toBe('result');
    expect(checkout.card).toBeNull();
    expect(checkout.transaction.id).toBe('tx-1');
  });

  it('guarda el error si el pago falla', async () => {
    cardToken.tokenizeCard.mockResolvedValue('tok_1');
    backend.createTransaction.mockRejectedValue(new Error('Sin stock'));
    const store = createStore();
    store.dispatch(startCheckout({ productId: 1, quantity: 1 }));
    await store.dispatch(submitCheckoutForm(form));

    await store.dispatch(payOrder());

    expect(store.getState().checkout.error).toBe('Sin stock');
  });

  it('pide la tarjeta de nuevo si no hay token', async () => {
    const store = createStore();
    store.dispatch(startCheckout({ productId: 1, quantity: 1 }));

    await store.dispatch(payOrder());

    expect(store.getState().checkout.error).toBe('Vuelve a ingresar los datos de la tarjeta');
    expect(backend.createTransaction).not.toHaveBeenCalled();
  });

  it('actualiza el estado de la transacción', async () => {
    backend.getTransaction.mockResolvedValue({ id: 'tx-1', status: 'APPROVED' });
    const store = createStore();

    await store.dispatch(refreshTransaction('tx-1'));

    expect(store.getState().checkout.transaction.status).toBe('APPROVED');
  });
});

describe('productsSlice', () => {
  it('carga los productos', async () => {
    backend.getProducts.mockResolvedValue([{ id: 1 }]);
    const store = createStore();

    await store.dispatch(fetchProducts());

    expect(store.getState().products.items).toEqual([{ id: 1 }]);
  });

  it('guarda el error si no se pudieron cargar', async () => {
    backend.getProducts.mockRejectedValue(new Error('caído'));
    const store = createStore();

    await store.dispatch(fetchProducts());

    expect(store.getState().products.error).toBe('caído');
  });
});

describe('storage (recuperar progreso)', () => {
  it('devuelve el estado inicial si no hay nada guardado', () => {
    expect(loadCheckout()).toEqual(initialState);
  });

  it('recupera el paso guardado pero sin loading ni error', () => {
    saveCheckout({ ...initialState, step: 'summary', loading: true, error: 'x' });
    const saved = JSON.parse(localStorage.getItem('checkout'));
    expect(saved.loading).toBeUndefined();
    expect(loadCheckout()).toEqual({ ...initialState, step: 'summary' });
  });

  it('ignora datos dañados', () => {
    localStorage.setItem('checkout', '{dañado');
    expect(loadCheckout()).toEqual(initialState);
  });

  it('no falla si el navegador no deja guardar', () => {
    const spy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('lleno');
    });
    expect(() => saveCheckout(initialState)).not.toThrow();
    spy.mockRestore();
  });

  it('el store guarda cada cambio en localStorage', () => {
    const store = createStore();
    store.dispatch(startCheckout({ productId: 1, quantity: 1 }));
    expect(JSON.parse(localStorage.getItem('checkout')).step).toBe('form');
  });
});
