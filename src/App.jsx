import { Navigate, Route, Routes } from 'react-router-dom'
import { MainLayout } from './components/layout/MainLayout'
import { Home } from './pages/home/Home'
import { UnavailablePage } from './pages/UnavailablePage'
import { AccountProvider } from './pages/account/AccountContext'
import { GuestOrderPage, LoginPage, RequireAccount, SignupPage } from './pages/account/AuthPages'
import { CartPage, WishlistPage } from './pages/account/CommercePages'
import { PurchasePage } from './pages/account/PurchasePage'
import { MemberLayout, MemberPage } from './pages/account/MemberPages'
import './pages/account/scss/account.scss'

function App() {
  return (
    <AccountProvider>
      <Routes>
        <Route path="/purchase" element={<PurchasePage />} />
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Navigate to="/" replace state={{ openSearch: true }} />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/guest-order" element={<GuestOrderPage />} />
          <Route path="/wishlist" element={<RequireAccount><WishlistPage /></RequireAccount>} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/mypage" element={<RequireAccount><MemberLayout /></RequireAccount>}>
            <Route index element={<MemberPage />} />
            <Route path="orders" element={<MemberPage key="orders" page="orders" />} />
            <Route path="orders/:orderId" element={<MemberPage key="order" page="order" />} />
            <Route path="requests" element={<MemberPage page="requests" />} />
            <Route path="benefits" element={<MemberPage page="benefits" />} />
            <Route path="recent" element={<MemberPage page="recent" />} />
            <Route path="posts" element={<MemberPage page="posts" />} />
            <Route path="profile" element={<MemberPage page="profile" />} />
            <Route path="addresses" element={<MemberPage page="addresses" />} />
            <Route path="addresses/new" element={<MemberPage page="address" />} />
          </Route>
          <Route path="*" element={<UnavailablePage />} />
        </Route>
      </Routes>
    </AccountProvider>
  )
}

export default App
