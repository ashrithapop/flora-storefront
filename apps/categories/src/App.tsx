import '@flora/ui/styles.css';
import './styles.css';

import { Route, Routes } from 'react-router';
import { CataloguePage } from './pages/CataloguePage';
import { NotFound } from './pages/NotFound';
import { ProductPage } from './pages/ProductPage';

/** Mounted at /categories/* by the shell, which also provides the router. */
export default function App() {
  return (
    <Routes>
      <Route index element={<CataloguePage />} />
      <Route path="product/:id" element={<ProductPage />} />
      <Route path=":slug" element={<CataloguePage />} />
      <Route path="*" element={<NotFound title="We can't find that page" />} />
    </Routes>
  );
}
