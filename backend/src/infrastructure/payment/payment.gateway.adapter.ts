import { createHash } from 'crypto';
import { TransactionStatus } from '../../domain/models/transaction';
import {
  PaymentGateway,
  PaymentRequest,
  PaymentResponse,
} from '../../domain/ports/payment.gateway';

export interface PaymentGatewayConfig {
  apiUrl: string;
  publicKey: string;
  integrityKey: string;
}

// Adaptador HTTP hacia la API del proveedor de pagos (ambiente sandbox).
export class PaymentGatewayAdapter implements PaymentGateway {
  constructor(private readonly config: PaymentGatewayConfig) {}

  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    const tokens = await this.getAcceptanceTokens();

    const body = {
      acceptance_token: tokens.acceptance,
      accept_personal_auth: tokens.personalData,
      amount_in_cents: request.amountInCents,
      currency: 'COP',
      signature: this.signature(request.reference, request.amountInCents),
      customer_email: request.customerEmail,
      reference: request.reference,
      payment_method: {
        type: 'CARD',
        token: request.cardToken,
        installments: request.installments,
      },
    };

    const data = await this.request('/transactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.publicKey}`,
      },
      body: JSON.stringify(body),
    });
    return { id: data.id, status: data.status as TransactionStatus };
  }

  async getPayment(id: string): Promise<PaymentResponse> {
    const data = await this.request(`/transactions/${encodeURIComponent(id)}`);
    return { id: data.id, status: data.status as TransactionStatus };
  }

  // Tokens de aceptación de términos que exige el proveedor para cada pago.
  private async getAcceptanceTokens() {
    const data = await this.request(`/merchants/${this.config.publicKey}`);
    return {
      acceptance: data.presigned_acceptance.acceptance_token,
      personalData: data.presigned_personal_data_auth.acceptance_token,
    };
  }

  // Firma de integridad: SHA256 de referencia + monto + moneda + llave de integridad.
  private signature(reference: string, amountInCents: number): string {
    const text = `${reference}${amountInCents}COP${this.config.integrityKey}`;
    return createHash('sha256').update(text).digest('hex');
  }

  private async request(path: string, options?: RequestInit) {
    const response = await fetch(`${this.config.apiUrl}${path}`, options);
    if (!response.ok) {
      throw new Error(`Error del proveedor de pagos: ${response.status}`);
    }
    const json = await response.json();
    return json.data;
  }
}
