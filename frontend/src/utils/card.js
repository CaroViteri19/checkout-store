// Validaciones del formulario de tarjeta y entrega.

export function onlyDigits(value) {
  return value.replace(/\D/g, '');
}

// Agrupa el número de tarjeta de a 4 dígitos: 4242 4242 4242 4242
export function formatCardNumber(value) {
  return onlyDigits(value).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

// VISA empieza por 4. MasterCard empieza por 51-55 o 22-27.
export function getCardBrand(number) {
  const digits = onlyDigits(number);
  if (/^4/.test(digits)) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'MASTERCARD';
  return null;
}

// Algoritmo de Luhn: verifica que el número de tarjeta tenga una estructura válida.
export function isValidLuhn(number) {
  const digits = onlyDigits(number);
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      digit = digit * 2;
      if (digit > 9) digit = digit - 9;
    }
    sum += digit;
  }
  return digits.length > 0 && sum % 10 === 0;
}

// La fecha de vencimiento no puede estar en el pasado.
export function isValidExpiry(month, year, today = new Date()) {
  const m = Number(month);
  const y = 2000 + Number(year);
  if (!/^\d{2}$/.test(month) || !/^\d{2}$/.test(year) || m < 1 || m > 12) {
    return false;
  }
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  return y > currentYear || (y === currentYear && m >= currentMonth);
}

// Devuelve un objeto con los errores encontrados. Si está vacío, el formulario es válido.
export function validateCheckoutForm(form) {
  const errors = {};
  const cardNumber = onlyDigits(form.cardNumber);

  if (cardNumber.length !== 16 || !isValidLuhn(cardNumber)) {
    errors.cardNumber = 'Número de tarjeta inválido';
  } else if (!getCardBrand(cardNumber)) {
    errors.cardNumber = 'Solo aceptamos VISA o MasterCard';
  }
  if (form.cardHolder.trim().length < 5) {
    errors.cardHolder = 'Escribe el nombre como aparece en la tarjeta';
  }
  if (!isValidExpiry(form.expMonth, form.expYear)) {
    errors.expiry = 'Fecha de vencimiento inválida';
  }
  if (!/^\d{3,4}$/.test(form.cvc)) {
    errors.cvc = 'CVC inválido';
  }
  if (form.fullName.trim().length < 3) {
    errors.fullName = 'Escribe tu nombre completo';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Correo inválido';
  }
  if (!/^\d{7,15}$/.test(form.phone)) {
    errors.phone = 'Teléfono inválido';
  }
  if (form.address.trim().length < 5) {
    errors.address = 'Escribe la dirección de entrega';
  }
  if (form.city.trim().length < 3) {
    errors.city = 'Escribe la ciudad';
  }
  return errors;
}
