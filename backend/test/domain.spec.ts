import { BASE_FEE, DELIVERY_FEE, calculateAmounts } from '../src/domain/fees';
import { fail, ok } from '../src/shared/result';

describe('calculateAmounts', () => {
  it('suma el producto, la tarifa base y el envío', () => {
    expect(calculateAmounts(50000, 2)).toEqual({
      productAmount: 100000,
      baseFee: BASE_FEE,
      deliveryFee: DELIVERY_FEE,
      total: 100000 + BASE_FEE + DELIVERY_FEE,
    });
  });
});

describe('result', () => {
  it('ok guarda el valor', () => {
    expect(ok(5)).toEqual({ ok: true, value: 5 });
  });

  it('fail guarda el error', () => {
    expect(fail('NOT_FOUND', 'no existe')).toEqual({
      ok: false,
      error: { code: 'NOT_FOUND', message: 'no existe' },
    });
  });
});
