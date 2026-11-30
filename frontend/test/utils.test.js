import {
  formatCardNumber,
  getCardBrand,
  isValidExpiry,
  isValidLuhn,
  onlyDigits,
  validateCheckoutForm,
} from '../src/utils/card';
import { formatMoney } from '../src/utils/money';

describe('utilidades de tarjeta', () => {
  it('deja solo números', () => {
    expect(onlyDigits('42a4-2 ')).toBe('4242');
  });

  it('agrupa el número de a 4', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
  });

  it('detecta VISA y MasterCard', () => {
    expect(getCardBrand('4242')).toBe('VISA');
    expect(getCardBrand('5555')).toBe('MASTERCARD');
    expect(getCardBrand('2221')).toBe('MASTERCARD');
    expect(getCardBrand('3782')).toBeNull();
  });

  it('valida con Luhn', () => {
    expect(isValidLuhn('4242 4242 4242 4242')).toBe(true);
    expect(isValidLuhn('4242 4242 4242 4241')).toBe(false);
    expect(isValidLuhn('')).toBe(false);
  });

  it('valida la fecha de vencimiento', () => {
    const today = new Date(2026, 10, 30); // noviembre 2026
    expect(isValidExpiry('12', '26', today)).toBe(true);
    expect(isValidExpiry('11', '26', today)).toBe(true);
    expect(isValidExpiry('10', '26', today)).toBe(false);
    expect(isValidExpiry('01', '30', today)).toBe(true);
    expect(isValidExpiry('13', '30', today)).toBe(false);
    expect(isValidExpiry('1', '30', today)).toBe(false);
  });
});

describe('validateCheckoutForm', () => {
  const validForm = {
    cardNumber: '4242 4242 4242 4242',
    cardHolder: 'Ana Pérez',
    expMonth: '12',
    expYear: '35',
    cvc: '123',
    fullName: 'Ana Pérez',
    email: 'ana@mail.com',
    phone: '3001234567',
    address: 'Calle 1 # 2-3',
    city: 'Bogotá',
  };

  it('no devuelve errores si todo está bien', () => {
    expect(validateCheckoutForm(validForm)).toEqual({});
  });

  it('devuelve un error por cada campo inválido', () => {
    const errors = validateCheckoutForm({
      cardNumber: '1234',
      cardHolder: '',
      expMonth: '00',
      expYear: '20',
      cvc: '1',
      fullName: '',
      email: 'correo',
      phone: '12',
      address: '',
      city: '',
    });
    expect(Object.keys(errors)).toEqual([
      'cardNumber', 'cardHolder', 'expiry', 'cvc', 'fullName', 'email', 'phone', 'address', 'city',
    ]);
  });

  it('rechaza franquicias distintas a VISA y MasterCard', () => {
    const errors = validateCheckoutForm({ ...validForm, cardNumber: '6011 1111 1111 1117' });
    expect(errors.cardNumber).toBe('Solo aceptamos VISA o MasterCard');
  });
});

describe('formatMoney', () => {
  it('muestra pesos colombianos sin decimales', () => {
    expect(formatMoney(189900)).toMatch(/189\.900/);
  });
});
