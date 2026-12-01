import { Route, Routes } from 'react-router-dom'
import './firebase/firebase'
import { MainLayout } from './components/layout/MainLayout'
// 메인 메뉴
import { Home } from './pages/home/Home';
import { About } from './pages/brand/About';
import { Journal } from './pages/brand/Journal';
import { News } from './pages/brand/News';
import { Store } from './pages/brand/Store';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* 메인 */}
        <Route path="/" element={<Home />} />
        <Route path='/brand' element={<About />} />
        <Route path='/brand/about' element={<About />} />
        <Route path='/brand/journal' element={<Journal />} />
        <Route path='/brand/news' element={<News />} />
        <Route path='/brand/store' element={<Store />} />
        <Route path="*" element={null} />
      </Route>
    </Routes>
  )
}

export default App
