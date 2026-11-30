import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { refreshTransaction, resetCheckout } from '../store/checkoutSlice';
import { fetchProducts } from '../store/productsSlice';
import { formatMoney } from '../utils/money';

const MESSAGES = {
  PENDING: { title: 'Procesando tu pago...', className: 'pending' },
  APPROVED: { title: '¡Pago aprobado!', className: 'approved' },
  DECLINED: { title: 'Pago rechazado', className: 'failed' },
  VOIDED: { title: 'Pago anulado', className: 'failed' },
  ERROR: { title: 'No pudimos procesar el pago', className: 'failed' },
};

// Paso 4: estado final de la transacción.
export default function ResultPage() {
  const dispatch = useDispatch();
  const transaction = useSelector((state) => state.checkout.transaction);
  const status = transaction?.status;
  const id = transaction?.id;

  // Mientras siga en PENDING se consulta el estado cada 3 segundos.
  useEffect(() => {
    if (status !== 'PENDING') return undefined;
    const timer = setInterval(() => dispatch(refreshTransaction(id)), 3000);
    return () => clearInterval(timer);
  }, [status, id, dispatch]);

  // Paso 5: vuelve a la tienda con el stock actualizado.
  function backToStore() {
    dispatch(resetCheckout());
    dispatch(fetchProducts());
  }

  if (!transaction) return null;
  const message = MESSAGES[status] ?? MESSAGES.ERROR;

  return (
    <section className={`result result-${message.className}`}>
      <h2>{message.title}</h2>
      <p>Referencia: {transaction.reference}</p>
      <p>Total: {formatMoney(transaction.total)}</p>
      {status === 'APPROVED' && <p>Tu producto ya fue asignado para la entrega.</p>}
      <button className="button" onClick={backToStore} disabled={status === 'PENDING'}>
        Volver a la tienda
      </button>
    </section>
  );
}
