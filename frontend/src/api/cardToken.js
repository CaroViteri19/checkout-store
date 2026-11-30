import { PAYMENT_API_URL, PAYMENT_PUBLIC_KEY } from '../config';

// Envía los datos de la tarjeta directamente al proveedor de pagos y recibe un token.
// Así el número de tarjeta y el CVC nunca pasan por nuestro backend ni se guardan.
export async function tokenizeCard(card) {
  const response = await fetch(`${PAYMENT_API_URL}/tokens/cards`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${PAYMENT_PUBLIC_KEY}`,
    },
    body: JSON.stringify({
      number: card.number,
      cvc: card.cvc,
      exp_month: card.expMonth,
      exp_year: card.expYear,
      card_holder: card.holder,
    }),
  });
  if (!response.ok) {
    throw new Error('No pudimos validar la tarjeta. Revisa los datos.');
  }
  const json = await response.json();
  return json.data.id;
}
