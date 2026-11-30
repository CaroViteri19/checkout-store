import { TransactionStatus } from '../models/transaction';

export const PAYMENT_GATEWAY = 'PAYMENT_GATEWAY';

export interface PaymentRequest {
  reference: string;
  amountInCents: number;
  customerEmail: string;
  cardToken: string;
  installments: number;
}

export interface PaymentResponse {
  id: string;
  status: TransactionStatus;
}

// Puerto hacia el proveedor de pagos externo.
export interface PaymentGateway {
  createPayment(request: PaymentRequest): Promise<PaymentResponse>;
  getPayment(id: string): Promise<PaymentResponse>;
}
