import { Navigate, Route, Routes } from 'react-router-dom';
import './firebase/firebase';

import { MainLayout } from './components/layout/MainLayout';

// 메인 메뉴
import { Home } from './pages/home/Home';
import { Product } from './pages/product/Product';
import { UnavailablePage } from './pages/UnavailablePage';

// 회원 관련
import { AccountProvider } from './pages/account/AccountContext';
import { RequireAccount } from './pages/account/AuthLayout';
import { LoginPage } from './pages/account/LoginPage';
import { SignupPage } from './pages/account/SignupPage';
import { GuestOrderPage } from './pages/account/GuestOrderPage';
import { CartPage } from './pages/account/CartPage';
import { WishlistPage } from './pages/account/WishlistPage';
import { PurchasePage } from './pages/account/PurchasePage';
import { MemberLayout } from './pages/account/MemberLayout';
import { DashboardPage } from './pages/account/DashboardPage';
import { OrdersPage } from './pages/account/OrdersPage';
import { OrderDetailPage } from './pages/account/OrderDetailPage';
import { RequestsPage } from './pages/account/RequestsPage';
import { BenefitsPage } from './pages/account/BenefitsPage';
import { AccountActivity } from './pages/account/ActivityPage';
import { ProfilePage } from './pages/account/ProfilePage';
import { AddressBook, AddressForm } from './pages/account/AddressPage';

import './pages/account/scss/account.scss';

function App() {
  return (
    <AccountProvider>
      <Routes>
        {/* 주문·결제 (공통 레이아웃 제외) */}
        <Route path="/purchase" element={<PurchasePage />} />

        <Route element={<MainLayout />}>

          {/* 메인·검색 */}
          <Route path="/" element={<Home />} />
          <Route
            path="/search"
            element={
              <Navigate
                to="/"
                replace
                state={{ openSearch: true }}
              />
            }
          />

          {/* 제품 */}
          <Route path="/product" element={<Product />} />

          {/* 로그인·회원가입·비회원 주문조회 */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/guest-order" element={<GuestOrderPage />} />

          {/* 찜 상품·장바구니 */}
          <Route
            path="/wishlist"
            element={
              <RequireAccount>
                <WishlistPage />
              </RequireAccount>
            }
          />
          <Route path="/cart" element={<CartPage />} />

          {/* 마이페이지 */}
          <Route
            path="/mypage"
            element={
              <RequireAccount>
                <MemberLayout />
              </RequireAccount>
            }
          >
            <Route index element={<DashboardPage />} />

            {/* 주문·배송 조회 및 요청 */}
            <Route path="orders" element={<OrdersPage key="orders" />} />
            <Route path="orders/:orderId" element={<OrderDetailPage key="order" />} />
            <Route path="requests" element={<RequestsPage />} />

            {/* 쿠폰·적립금, 최근 본 상품, 나의 게시글 */}
            <Route path="benefits" element={<BenefitsPage />} />
            <Route path="recent" element={<AccountActivity key="recent" kind="recent" />} />
            <Route path="posts" element={<AccountActivity key="posts" kind="posts" />} />

            {/* 회원정보·배송지 관리 */}
            <Route path="profile" element={<ProfilePage />} />
            <Route path="addresses" element={<AddressBook />} />
            <Route path="addresses/new" element={<AddressForm />} />
          </Route>

          {/* 미구현 페이지 */}
          <Route path="*" element={<UnavailablePage />} />

        </Route>
      </Routes>
    </AccountProvider>
  );
}

export default App;