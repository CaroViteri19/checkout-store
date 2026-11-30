// Logo de la franquicia detectada a partir del número de tarjeta.
export default function CardBrand({ brand }) {
  if (brand === 'VISA') {
    return <span className="brand brand-visa" aria-label="VISA">VISA</span>;
  }
  if (brand === 'MASTERCARD') {
    return (
      <span className="brand brand-mc" aria-label="MasterCard">
        <i />
        <i />
      </span>
    );
  }
  return null;
}
