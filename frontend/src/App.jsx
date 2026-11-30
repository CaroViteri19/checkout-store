import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import CheckoutModal from './components/CheckoutModal';
import ProductPage from './components/ProductPage';
import ResultPage from './components/ResultPage';
import SummaryBackdrop from './components/SummaryBackdrop';
import { fetchProducts } from './store/productsSlice';

export default function App() {
  const dispatch = useDispatch();
  const step = useSelector((state) => state.checkout.step);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <div className="app">
      <header className="header">
        <h1>Tienda</h1>
      </header>
      <main className="content">
        {step === 'result' ? <ResultPage /> : <ProductPage />}
      </main>
      {step === 'form' && <CheckoutModal />}
      {step === 'summary' && <SummaryBackdrop />}
    </div>
  );
}
