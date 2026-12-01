import { Navigate, Route, Routes } from 'react-router-dom';
import './firebase/firebase';

import { MainLayout } from './components/layout/MainLayout';

// 메인 메뉴
import { Home } from './pages/home/Home';
import { Product } from './pages/product/Product';
import { UnavailablePage } from './pages/UnavailablePage';

// 회원 관련
import { AccountProvider } from './pages/account/AccountContext';
import {
  GuestOrderPage,
  LoginPage,
  RequireAccount,
  SignupPage
} from './pages/account/AuthPages';

import {
  CartPage,
  WishlistPage
} from './pages/account/CommercePages';

import { PurchasePage } from './pages/account/PurchasePage';

import {
  MemberLayout,
  MemberPage
} from './pages/account/MemberPages';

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
            <Route index element={<MemberPage />} />

            {/* 주문·배송 조회 및 요청 */}
            <Route
              path="orders"
              element={<MemberPage key="orders" page="orders" />}
            />
            <Route
              path="orders/:orderId"
              element={<MemberPage key="order" page="order" />}
            />
            <Route
              path="requests"
              element={<MemberPage page="requests" />}
            />

            {/* 쿠폰·적립금, 최근 본 상품, 나의 게시글 */}
            <Route
              path="benefits"
              element={<MemberPage page="benefits" />}
            />
            <Route
              path="recent"
              element={<MemberPage page="recent" />}
            />
            <Route
              path="posts"
              element={<MemberPage page="posts" />}
            />

            {/* 회원정보·배송지 관리 */}
            <Route
              path="profile"
              element={<MemberPage page="profile" />}
            />
            <Route
              path="addresses"
              element={<MemberPage page="addresses" />}
            />
            <Route
              path="addresses/new"
              element={<MemberPage page="address" />}
            />
          </Route>

          {/* 미구현 페이지 */}
          <Route path="*" element={<UnavailablePage />} />

        </Route>
      </Routes>
    </AccountProvider>
  );
}

export default App;