import { Route, Routes } from 'react-router-dom'
import './firebase/firebase'
import { MainLayout } from './components/layout/MainLayout'
// 메인 메뉴
import { Home } from './pages/home/Home';

import { Partnership, PartnershipDetail } from './pages/partnership/Partnership';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
                {/* 메인 */}
        <Route path="/" element={<Home />} />
        <Route path="/partnership" element={<Partnership />} />
        <Route path="/partnership/dining" element={<Partnership />} />
        <Route path="/partnership/contact" element={<Partnership initialContact />} />
        <Route path="/partnership/:id" element={<PartnershipDetail />} />
        <Route path="*" element={null} />
      </Route>
    </Routes>
  )
}

export default App
