import { createTransaction, getProducts, getTransaction } from '../src/api/backend';
import { tokenizeCard } from '../src/api/cardToken';

// Respuesta falsa de fetch
function reply(body, ok = true, status = 200) {
  return Promise.resolve({ ok, status, json: () => Promise.resolve(body) });
}

describe('api del backend', () => {
  afterEach(() => {
    delete global.fetch;
  });

  it('obtiene productos', async () => {
    global.fetch = jest.fn(() => reply([{ id: 1 }]));
    expect(await getProducts()).toEqual([{ id: 1 }]);
  });

  it('crea una transacción con POST', async () => {
    global.fetch = jest.fn(() => reply({ id: 'tx-1' }));
    await createTransaction({ productId: 1 });
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toMatch(/\/transactions$/);
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({ productId: 1 });
  });

  it('consulta una transacción', async () => {
    global.fetch = jest.fn(() => reply({ id: 'tx-1', status: 'APPROVED' }));
    expect((await getTransaction('tx-1')).status).toBe('APPROVED');
  });

  it('muestra un mensaje claro si no hay stock', async () => {
    global.fetch = jest.fn(() => reply({}, false, 409));
    await expect(createTransaction({})).rejects.toThrow('No hay unidades suficientes');
  });

  it('muestra un mensaje general en otros errores', async () => {
    global.fetch = jest.fn(() => reply({}, false, 500));
    await expect(getProducts()).rejects.toThrow('No pudimos comunicarnos');
  });
});

describe('tokenizeCard', () => {
  const card = { number: '4242424242424242', cvc: '123', expMonth: '12', expYear: '35', holder: 'Ana' };

  afterEach(() => {
    delete global.fetch;
  });

  it('devuelve el token de la tarjeta', async () => {
    global.fetch = jest.fn(() => reply({ data: { id: 'tok_1' } }));
    expect(await tokenizeCard(card)).toBe('tok_1');
    const body = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(body).toEqual({
      number: '4242424242424242',
      cvc: '123',
      exp_month: '12',
      exp_year: '35',
      card_holder: 'Ana',
    });
  });

  it('lanza error si la tarjeta no es válida', async () => {
    global.fetch = jest.fn(() => reply({}, false, 422));
    await expect(tokenizeCard(card)).rejects.toThrow('No pudimos validar la tarjeta');
  });
});
