import { API_URL } from '../config';

// Llamadas al backend de la tienda.

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);
  if (!response.ok) {
    if (response.status === 409) throw new Error('No hay unidades suficientes del producto');
    throw new Error('No pudimos comunicarnos con la tienda. Intenta de nuevo.');
  }
  return response.json();
}

export function getProducts() {
  return request('/products');
}

export function createTransaction(data) {
  return request('/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export function getTransaction(id) {
  return request(`/transactions/${id}`);
}
