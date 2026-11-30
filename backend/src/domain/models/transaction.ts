// Transacción de pago. Los valores están en pesos colombianos.
export type TransactionStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'VOIDED' | 'ERROR';

export interface Transaction {
  id: string;
  reference: string;
  productId: number;
  customerId: string;
  quantity: number;
  productAmount: number;
  baseFee: number;
  deliveryFee: number;
  total: number;
  status: TransactionStatus;
  externalId: string | null;
  createdAt: Date;
}
