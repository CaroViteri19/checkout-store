import { createHash } from 'crypto';
import { PaymentGatewayAdapter } from '../src/infrastructure/payment/payment.gateway.adapter';

describe('PaymentGatewayAdapter', () => {
  const adapter = new PaymentGatewayAdapter({
    apiUrl: 'https://sandbox.test/v1',
    publicKey: 'pub_test',
    integrityKey: 'integrity_test',
  });

  // Respuesta falsa de fetch
  function reply(data: object, ok = true, status = 200) {
    return { ok, status, json: async () => ({ data }) };
  }

  afterEach(() => jest.restoreAllMocks());

  it('crea el pago con tokens de aceptación y firma', async () => {
    const fetchMock = jest
      .spyOn(global, 'fetch')
      .mockResolvedValueOnce(
        reply({
          presigned_acceptance: { acceptance_token: 'acc' },
          presigned_personal_data_auth: { acceptance_token: 'per' },
        }) as any,
      )
      .mockResolvedValueOnce(reply({ id: 'ext-1', status: 'PENDING' }) as any);

    const result = await adapter.createPayment({
      reference: 'TX-1',
      amountInCents: 1000,
      customerEmail: 'ana@mail.com',
      cardToken: 'tok',
      installments: 1,
    });

    expect(result).toEqual({ id: 'ext-1', status: 'PENDING' });
    expect(fetchMock).toHaveBeenNthCalledWith(1, 'https://sandbox.test/v1/merchants/pub_test', undefined);

    const body = JSON.parse((fetchMock.mock.calls[1][1] as any).body);
    const expectedSignature = createHash('sha256')
      .update('TX-11000COPintegrity_test')
      .digest('hex');
    expect(body).toEqual(
      expect.objectContaining({
        acceptance_token: 'acc',
        accept_personal_auth: 'per',
        amount_in_cents: 1000,
        signature: expectedSignature,
        payment_method: { type: 'CARD', token: 'tok', installments: 1 },
      }),
    );
  });

  it('consulta el estado de un pago', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(reply({ id: 'ext-1', status: 'APPROVED' }) as any);
    expect(await adapter.getPayment('ext-1')).toEqual({ id: 'ext-1', status: 'APPROVED' });
  });

  it('lanza error si el proveedor responde con error', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(reply({}, false, 422) as any);
    await expect(adapter.getPayment('ext-1')).rejects.toThrow('422');
  });
});
