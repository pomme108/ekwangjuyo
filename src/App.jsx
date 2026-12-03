import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import './firebase/firebase';

// 공통 레이아웃
import { MainLayout } from './components/layout/MainLayout';

// 메인
import { Home } from './pages/home/Home';

// 제품
import { Product } from './pages/product/Product';
import { ProductList } from './pages/product/ProductList';
import { ProductCollection } from './pages/product/ProductCollection';
import { ProductGift } from './pages/product/ProductGift';

// 브랜드
import { About } from './pages/brand/About';
import { Journal } from './pages/brand/Journal';
import { News } from './pages/brand/News';
import { Store } from './pages/brand/Store';

// 파트너십
import {
  Partnership,
  PartnershipDetail
} from './pages/partnership/Partnership';

// 미구현 페이지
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

// 회원 관련 스타일
import './pages/account/scss/account.scss';

const SearchResults = lazy(() => import('./pages/search/SearchResults'));

function App() {
  return (
    <AccountProvider>
      <Routes>

        {/* 주문·결제 (공통 레이아웃 제외) */}
        <Route
          path="/purchase"
          element={<PurchasePage />}
        />

        {/* 공통 헤더·푸터 레이아웃 */}
        <Route element={<MainLayout />}>

          {/* ==============================
              메인·검색
          ============================== */}

          <Route path="/" element={<Home />} />

          <Route
            path="/search"
            element={
              <Suspense fallback={<main role="status">상품 검색을 불러오는 중입니다.</main>}>
                <SearchResults />
              </Suspense>
            }
          />

          {/* ==============================
              제품
          ============================== */}

          <Route
            path="/product"
            element={<Product />}
          />

          <Route
            path="/products"
            element={<Product />}
          />

          <Route
            path="/products/collection"
            element={<ProductCollection />}
          />

          <Route
            path="/products/gift"
            element={<ProductGift />}
          />

          <Route
            path="/products/:category"
            element={<ProductList />}
          />

          {/* ==============================
              브랜드
          ============================== */}

          <Route
            path="/brand"
            element={<About />}
          />

          <Route
            path="/brand/about"
            element={<About />}
          />

          <Route
            path="/brand/journal"
            element={<Journal />}
          />

          <Route
            path="/brand/news"
            element={<News />}
          />

          <Route
            path="/brand/store"
            element={<Store />}
          />

          {/* ==============================
              파트너십
          ============================== */}

          <Route
            path="/partnership"
            element={<Partnership />}
          />

          <Route
            path="/partnership/dining"
            element={<Partnership />}
          />

          <Route
            path="/partnership/contact"
            element={<Partnership initialContact />}
          />

          <Route
            path="/partnership/:id"
            element={<PartnershipDetail />}
          />

          {/* ==============================
              로그인·회원가입·비회원 주문조회
          ============================== */}

          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route
            path="/signup"
            element={<SignupPage />}
          />

          <Route
            path="/guest-order"
            element={<GuestOrderPage />}
          />

          {/* ==============================
              찜 상품·장바구니
          ============================== */}

          <Route
            path="/wishlist"
            element={
              <RequireAccount>
                <WishlistPage />
              </RequireAccount>
            }
          />

          <Route
            path="/cart"
            element={<CartPage />}
          />

          {/* ==============================
              마이페이지
          ============================== */}

          <Route
            path="/mypage"
            element={
              <RequireAccount>
                <MemberLayout />
              </RequireAccount>
            }
          >

            <Route
              index
              element={<MemberPage />}
            />

            <Route
              path="orders"
              element={
                <MemberPage
                  key="orders"
                  page="orders"
                />
              }
            />

            <Route
              path="orders/:orderId"
              element={
                <MemberPage
                  key="order"
                  page="order"
                />
              }
            />

            <Route
              path="requests"
              element={<MemberPage page="requests" />}
            />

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

          {/* ==============================
              미구현 페이지
          ============================== */}

          <Route
            path="*"
            element={<UnavailablePage />}
          />

        </Route>
      </Routes>
    </AccountProvider>
  );
}

export default App;