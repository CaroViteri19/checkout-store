import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { startCheckout } from '../store/checkoutSlice';
import { formatMoney } from '../utils/money';

// Paso 1: lista de productos con su stock.
export default function ProductPage() {
  const { items, loading, error } = useSelector((state) => state.products);

  if (loading && items.length === 0) return <p className="message">Cargando productos...</p>;
  if (error) return <p className="message error">No pudimos cargar los productos.</p>;

  return (
    <section className="products">
      {items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}

function ProductCard({ product }) {
  const dispatch = useDispatch();
  const [quantity, setQuantity] = useState(1);
  const soldOut = product.stock === 0;
  const maxQuantity = Math.min(product.stock, 10);

  return (
    <article className="product">
      <img src={product.imageUrl} alt={product.name} width="400" height="300" loading="lazy" />
      <div className="product-body">
        <h2>{product.name}</h2>
        <p className="muted">{product.description}</p>
        <p className="price">{formatMoney(product.price)}</p>
        <p className={soldOut ? 'stock stock-out' : 'stock'}>
          {soldOut ? 'Agotado' : `${product.stock} unidades disponibles`}
        </p>

        {!soldOut && (
          <label className="quantity">
            Cantidad
            <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
              {Array.from({ length: maxQuantity }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}

        <button
          className="button"
          disabled={soldOut}
          onClick={() => dispatch(startCheckout({ productId: product.id, quantity }))}
        >
          Pagar con tarjeta de crédito
        </button>
      </div>
    </article>
  );
}
