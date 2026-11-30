// Tarifas fijas que se suman a cada compra (en pesos).
export const BASE_FEE = 3000;
export const DELIVERY_FEE = 10000;

// Calcula los valores del resumen de pago.
export function calculateAmounts(price: number, quantity: number) {
  const productAmount = price * quantity;
  return {
    productAmount,
    baseFee: BASE_FEE,
    deliveryFee: DELIVERY_FEE,
    total: productAmount + BASE_FEE + DELIVERY_FEE,
  };
}
