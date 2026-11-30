// Entrega asociada a una transacción.
// PENDING: esperando el pago, ASSIGNED: producto asignado, CANCELLED: el pago no se aprobó.
export type DeliveryStatus = 'PENDING' | 'ASSIGNED' | 'CANCELLED';

export interface Delivery {
  id: string;
  transactionId: string;
  customerId: string;
  productId: number;
  quantity: number;
  address: string;
  city: string;
  status: DeliveryStatus;
}
