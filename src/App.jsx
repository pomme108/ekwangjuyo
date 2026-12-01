import { Route, Routes } from 'react-router-dom';
import './firebase/firebase';
import { MainLayout } from './components/layout/MainLayout';

// 메인 메뉴
import { Home } from './pages/home/Home';
import { Product } from './pages/product/Product';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* 메인 */}
        <Route path="/" element={<Home />} />

        {/* 제품 */}
        <Route path="/product" element={<Product />} />

        <Route path="*" element={null} />
      </Route>
    </Routes>
  );
}

export default App;