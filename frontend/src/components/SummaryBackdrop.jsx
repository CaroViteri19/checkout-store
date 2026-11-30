import { useDispatch, useSelector } from 'react-redux';
import { BASE_FEE, DELIVERY_FEE } from '../config';
import { goToStep, payOrder } from '../store/checkoutSlice';
import { formatMoney } from '../utils/money';
import CardBrand from './CardBrand';

// Paso 3: resumen del pago en un componente tipo backdrop
// (capa de atrás con el título y capa de adelante con el detalle).
export default function SummaryBackdrop() {
  const dispatch = useDispatch();
  const checkout = useSelector((state) => state.checkout);
  const product = useSelector((state) =>
    state.products.items.find((item) => item.id === checkout.productId),
  );

  if (!product) return null;

  const productAmount = product.price * checkout.quantity;
  const total = productAmount + BASE_FEE + DELIVERY_FEE;

  return (
    <div className="backdrop">
      <div className="backdrop-back">
        <h2>Resumen de tu compra</h2>
        <p>{product.name}</p>
      </div>

      <section className="backdrop-front">
        <dl className="summary">
          <dt>Producto ({checkout.quantity} und.)</dt>
          <dd>{formatMoney(productAmount)}</dd>
          <dt>Tarifa base</dt>
          <dd>{formatMoney(BASE_FEE)}</dd>
          <dt>Envío</dt>
          <dd>{formatMoney(DELIVERY_FEE)}</dd>
          <dt className="total">Total</dt>
          <dd className="total">{formatMoney(total)}</dd>
        </dl>

        <p className="muted">
          Entrega en {checkout.delivery.address}, {checkout.delivery.city}
        </p>
        {checkout.card && (
          <p className="muted card-line">
            <CardBrand brand={checkout.card.brand} /> **** {checkout.card.last4}
          </p>
        )}

        {checkout.error && <p className="error">{checkout.error}</p>}

        <div className="actions">
          <button className="button button-light" onClick={() => dispatch(goToStep('form'))}>
            Editar datos
          </button>
          <button className="button" disabled={checkout.loading} onClick={() => dispatch(payOrder())}>
            {checkout.loading ? 'Procesando...' : `Pagar ${formatMoney(total)}`}
          </button>
        </div>
      </section>
    </div>
  );
}
