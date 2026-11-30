import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { goToStep, submitCheckoutForm } from '../store/checkoutSlice';
import { formatCardNumber, getCardBrand, onlyDigits, validateCheckoutForm } from '../utils/card';
import CardBrand from './CardBrand';

// Paso 2: datos de la tarjeta y de la entrega.
export default function CheckoutModal() {
  const dispatch = useDispatch();
  const { customer, delivery, loading, error } = useSelector((state) => state.checkout);

  // Los datos del cliente se recuperan si ya los había escrito; los de la tarjeta no se guardan.
  const [form, setForm] = useState({
    cardNumber: '',
    cardHolder: '',
    expMonth: '',
    expYear: '',
    cvc: '',
    ...customer,
    ...delivery,
  });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    const numeric = ['expMonth', 'expYear', 'cvc', 'phone'];
    let clean = value;
    if (name === 'cardNumber') clean = formatCardNumber(value);
    if (numeric.includes(name)) clean = onlyDigits(value);
    setForm({ ...form, [name]: clean });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validateCheckoutForm(form);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      dispatch(submitCheckoutForm(form));
    }
  }

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <form className="modal" onSubmit={handleSubmit} noValidate>
        <h2 id="modal-title">Datos de pago y entrega</h2>

        <fieldset>
          <legend>Tarjeta de crédito</legend>
          <div className="card-number">
            <Field
              label="Número de tarjeta"
              name="cardNumber"
              value={form.cardNumber}
              onChange={handleChange}
              error={errors.cardNumber}
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="0000 0000 0000 0000"
            />
            <CardBrand brand={getCardBrand(form.cardNumber)} />
          </div>
          <Field
            label="Nombre en la tarjeta"
            name="cardHolder"
            value={form.cardHolder}
            onChange={handleChange}
            error={errors.cardHolder}
            autoComplete="cc-name"
          />
          <div className="row">
            <Field label="Mes (MM)" name="expMonth" value={form.expMonth} onChange={handleChange}
              maxLength={2} inputMode="numeric" placeholder="MM" autoComplete="cc-exp-month" />
            <Field label="Año (AA)" name="expYear" value={form.expYear} onChange={handleChange}
              maxLength={2} inputMode="numeric" placeholder="AA" autoComplete="cc-exp-year" />
            <Field label="CVC" name="cvc" value={form.cvc} onChange={handleChange} error={errors.cvc}
              maxLength={4} inputMode="numeric" type="password" autoComplete="cc-csc" />
          </div>
          {errors.expiry && <small className="error">{errors.expiry}</small>}
        </fieldset>

        <fieldset>
          <legend>Entrega</legend>
          <Field label="Nombre completo" name="fullName" value={form.fullName}
            onChange={handleChange} error={errors.fullName} autoComplete="name" />
          <Field label="Correo" name="email" type="email" value={form.email}
            onChange={handleChange} error={errors.email} autoComplete="email" />
          <Field label="Teléfono" name="phone" value={form.phone} onChange={handleChange}
            error={errors.phone} inputMode="tel" autoComplete="tel" />
          <Field label="Dirección" name="address" value={form.address}
            onChange={handleChange} error={errors.address} autoComplete="street-address" />
          <Field label="Ciudad" name="city" value={form.city} onChange={handleChange}
            error={errors.city} autoComplete="address-level2" />
        </fieldset>

        {error && <p className="error">{error}</p>}

        <div className="actions">
          <button type="button" className="button button-light" onClick={() => dispatch(goToStep('product'))}>
            Cancelar
          </button>
          <button type="submit" className="button" disabled={loading}>
            {loading ? 'Validando...' : 'Continuar'}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, error, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input aria-invalid={Boolean(error)} {...props} />
      {error && <small className="error">{error}</small>}
    </label>
  );
}
