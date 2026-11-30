import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from '../src/App';
import * as backend from '../src/api/backend';
import * as cardToken from '../src/api/cardToken';
import { createStore } from '../src/store';
import { goToStep, startCheckout } from '../src/store/checkoutSlice';

jest.mock('../src/api/backend');
jest.mock('../src/api/cardToken');

const products = [
  { id: 1, name: 'Audífonos', description: 'Bluetooth', price: 100000, stock: 3, imageUrl: 'a.jpg' },
  { id: 2, name: 'Reloj', description: 'Deportivo', price: 50000, stock: 0, imageUrl: 'b.jpg' },
];

// Monta la app con un store nuevo y espera a que carguen los productos.
async function renderApp(setup) {
  const store = createStore();
  if (setup) setup(store);
  await act(async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );
  });
  return store;
}

function fillForm() {
  const values = {
    'Número de tarjeta': '4242424242424242',
    'Nombre en la tarjeta': 'Ana Pérez',
    'Mes (MM)': '12',
    'Año (AA)': '35',
    CVC: '123',
    'Nombre completo': 'Ana Pérez',
    Correo: 'ana@mail.com',
    Teléfono: '3001234567',
    Dirección: 'Calle 1 # 2-3',
    Ciudad: 'Bogotá',
  };
  Object.entries(values).forEach(([label, value]) => {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  });
}

beforeEach(() => {
  localStorage.clear();
  jest.resetAllMocks();
  backend.getProducts.mockResolvedValue(products);
});

describe('Página de productos', () => {
  it('muestra productos con su stock', async () => {
    await renderApp();
    expect(screen.getByText('Audífonos')).toBeInTheDocument();
    expect(screen.getByText('3 unidades disponibles')).toBeInTheDocument();
    expect(screen.getByText('Agotado')).toBeInTheDocument();
  });

  it('no deja comprar un producto agotado', async () => {
    await renderApp();
    const buttons = screen.getAllByText('Pagar con tarjeta de crédito');
    expect(buttons[1]).toBeDisabled();
  });

  it('muestra mensaje mientras carga', async () => {
    backend.getProducts.mockReturnValue(new Promise(() => {}));
    await renderApp();
    expect(screen.getByText('Cargando productos...')).toBeInTheDocument();
  });

  it('muestra mensaje si falla la carga', async () => {
    backend.getProducts.mockRejectedValue(new Error('caído'));
    await renderApp();
    expect(screen.getByText('No pudimos cargar los productos.')).toBeInTheDocument();
  });

  it('abre el modal con la cantidad elegida', async () => {
    const store = await renderApp();
    fireEvent.change(screen.getByLabelText('Cantidad'), { target: { value: '2' } });
    fireEvent.click(screen.getAllByText('Pagar con tarjeta de crédito')[0]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(store.getState().checkout.quantity).toBe(2);
  });
});

describe('Modal de tarjeta y entrega', () => {
  it('muestra errores si el formulario está vacío', async () => {
    await renderApp((store) => store.dispatch(startCheckout({ productId: 1, quantity: 1 })));
    fireEvent.click(screen.getByText('Continuar'));

    expect(screen.getByText('Número de tarjeta inválido')).toBeInTheDocument();
    expect(screen.getByText('Fecha de vencimiento inválida')).toBeInTheDocument();
    expect(cardToken.tokenizeCard).not.toHaveBeenCalled();
  });

  it('muestra el logo de la franquicia', async () => {
    await renderApp((store) => store.dispatch(startCheckout({ productId: 1, quantity: 1 })));

    fireEvent.change(screen.getByLabelText('Número de tarjeta'), { target: { value: '4242' } });
    expect(screen.getByLabelText('VISA')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Número de tarjeta'), { target: { value: '5555' } });
    expect(screen.getByLabelText('MasterCard')).toBeInTheDocument();
  });

  it('se puede cancelar', async () => {
    await renderApp((store) => store.dispatch(startCheckout({ productId: 1, quantity: 1 })));
    fireEvent.click(screen.getByText('Cancelar'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('muestra el error si la tarjeta no se pudo validar', async () => {
    cardToken.tokenizeCard.mockRejectedValue(new Error('No pudimos validar la tarjeta.'));
    await renderApp((store) => store.dispatch(startCheckout({ productId: 1, quantity: 1 })));
    fillForm();

    await act(async () => fireEvent.click(screen.getByText('Continuar')));

    expect(screen.getByText('No pudimos validar la tarjeta.')).toBeInTheDocument();
  });
});

describe('Flujo completo de pago', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('formulario -> resumen -> pago -> resultado -> tienda', async () => {
    cardToken.tokenizeCard.mockResolvedValue('tok_1');
    backend.createTransaction.mockResolvedValue({
      id: 'tx-1', reference: 'TX-1', total: 113000, status: 'PENDING',
    });
    backend.getTransaction.mockResolvedValue({
      id: 'tx-1', reference: 'TX-1', total: 113000, status: 'APPROVED',
    });
    const store = await renderApp((s) => s.dispatch(startCheckout({ productId: 1, quantity: 1 })));

    // Paso 2: formulario
    fillForm();
    await act(async () => fireEvent.click(screen.getByText('Continuar')));

    // Paso 3: resumen
    expect(screen.getByText('Resumen de tu compra')).toBeInTheDocument();
    expect(screen.getByText('Tarifa base')).toBeInTheDocument();
    expect(screen.getByText(/4242$/)).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByText(/^Pagar \$/)));

    // Paso 4: resultado pendiente y luego aprobado
    expect(screen.getByText('Procesando tu pago...')).toBeInTheDocument();
    await act(async () => jest.advanceTimersByTime(3000));
    expect(screen.getByText('¡Pago aprobado!')).toBeInTheDocument();

    // Paso 5: vuelve a la tienda y recarga el stock
    await act(async () => fireEvent.click(screen.getByText('Volver a la tienda')));
    expect(store.getState().checkout.step).toBe('product');
    expect(backend.getProducts).toHaveBeenCalledTimes(2);
  });
});

describe('Resumen', () => {
  it('permite volver a editar los datos', async () => {
    await renderApp((store) => {
      store.dispatch(startCheckout({ productId: 1, quantity: 1 }));
      store.dispatch(goToStep('summary'));
    });
    fireEvent.click(screen.getByText('Editar datos'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('muestra el error si el pago falla', async () => {
    cardToken.tokenizeCard.mockResolvedValue('tok_1');
    backend.createTransaction.mockRejectedValue(new Error('No hay unidades suficientes del producto'));
    await renderApp((s) => s.dispatch(startCheckout({ productId: 1, quantity: 1 })));
    fillForm();
    await act(async () => fireEvent.click(screen.getByText('Continuar')));

    await act(async () => fireEvent.click(screen.getByText(/^Pagar \$/)));
    expect(screen.getByText('No hay unidades suficientes del producto')).toBeInTheDocument();
  });

  it('no muestra nada si el producto aún no carga', async () => {
    backend.getProducts.mockReturnValue(new Promise(() => {}));
    await renderApp((store) => store.dispatch(goToStep('summary')));
    expect(screen.queryByText('Resumen de tu compra')).not.toBeInTheDocument();
  });
});

describe('Resultado', () => {
  it('muestra pago rechazado', async () => {
    localStorage.setItem(
      'checkout',
      JSON.stringify({ step: 'result', transaction: { id: 't', reference: 'R', total: 1, status: 'DECLINED' } }),
    );
    await renderApp();
    expect(screen.getByText('Pago rechazado')).toBeInTheDocument();
  });

  it('muestra error si el estado es desconocido', async () => {
    localStorage.setItem(
      'checkout',
      JSON.stringify({ step: 'result', transaction: { id: 't', reference: 'R', total: 1, status: 'OTRO' } }),
    );
    await renderApp();
    expect(screen.getByText('No pudimos procesar el pago')).toBeInTheDocument();
  });

  it('no muestra nada sin transacción', async () => {
    await renderApp((store) => store.dispatch(goToStep('result')));
    expect(screen.queryByText('Volver a la tienda')).not.toBeInTheDocument();
  });
});
