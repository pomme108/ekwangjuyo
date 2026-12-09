import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import './firebase/firebase';

import { MainLayout } from './components/layout/MainLayout';

// 메인 메뉴
import { Home } from './pages/home/Home';
import { UnavailablePage } from './pages/UnavailablePage';

// 제품
import { Product } from './pages/product/Product';
import { ProductList } from './pages/product/ProductList';
import { ProductCollection } from './pages/product/ProductCollection';
import { ProductGift } from './pages/product/ProductGift';
import { ProductYearEndGift } from './pages/product/ProductYearEndGift';
import { ProductCollectionList } from './pages/product/ProductCollectionList';

// 브랜드
import { About } from './pages/brand/About';
import { Journal } from './pages/brand/Journal';
import { News } from './pages/brand/News';
import { Store } from './pages/brand/Store';
import { BrandDetail } from './pages/brand/BrandDetail';

// 커뮤니티
import { Notice } from './pages/community/Notice';
import { Faq } from './pages/community/Faq';
import { Review } from './pages/community/Review';
import { Promotion } from './pages/community/Promotion';
import { PromotionDetail } from './pages/community/PromotionDetail'

// 파트너십
import {
  Partnership,
  PartnershipDetail
} from './pages/partnership/Partnership';

// 회원 관련
import {
  AccountProvider,
  MemberLayout
} from './pages/account/AccountContext';

import { RequireAccount } from './pages/account/ui';
import { LoginPage } from './pages/account/LoginPage';
import { SignupPage } from './pages/account/SignupPage';
import { GuestOrderPage } from './pages/account/GuestOrderPage';
import { GuestDeliveryPage, OrderCompletePage } from './pages/account/GuestPages';
import { CartPage } from './pages/account/CartPage';
import { WishlistPage } from './pages/account/WishlistPage';
import { PurchasePage } from './pages/account/PurchasePage';
import { DashboardPage } from './pages/account/DashboardPage';
import { OrdersPage } from './pages/account/OrdersPage';
import { OrderDetailPage } from './pages/account/OrderDetailPage';
import { RequestsPage } from './pages/account/RequestsPage';
import { BenefitsPage } from './pages/account/BenefitsPage';
import { AccountActivity } from './pages/account/ActivityPage';
import { ProfilePage } from './pages/account/ProfilePage';
import {
  AddressBook,
  AddressForm
} from './pages/account/AddressPage';

// 회원 관련 SCSS
import './pages/account/scss/account.scss';
import './pages/account/scss/auth.scss';
import { ProductDetail } from './pages/product/ProductDetail';


// 상품 검색 결과 페이지
const SearchResults = lazy(
  () => import('./pages/search/SearchResults')
);

function App() {
  return (
    <AccountProvider>
      <Routes>

        {/* 공통 레이아웃 */}
        <Route element={<MainLayout />}>
          <Route path="/purchase" element={<PurchasePage />} />

          {/* ==============================
              메인
          ============================== */}

          <Route
            path="/"
            element={<Home />}
          />

          {/* 상품 검색 */}
          <Route
            path="/search"
            element={
              <Suspense
                fallback={
                  <main role="status">
                    상품 검색을 불러오는 중입니다.
                  </main>
                }
              >
                <SearchResults />
              </Suspense>
            }
          />

          {/* ==============================
              제품
          ============================== */}

          {/* 전체 제품 */}
          <Route
            path="/products"
            element={<Product />}
          />

          {/* 개별 상품 상세페이지 */}
          <Route
            path="/products/detail/:id"
            element={<ProductDetail />}
          />

          {/* 컬렉션 */}
          <Route
            path="/products/collection"
            element={<ProductCollection />}
          />

          {/* 컬렉션 상세 목록 */}
          <Route
            path="/products/collection/:collection"
            element={<ProductCollectionList />}
          />

          {/* 선물 추천 */}
          <Route
            path="/products/gift"
            element={<ProductGift />}
          />
          <Route path="/products/gift/year-end" element={<ProductYearEndGift />} />

          {/* 카테고리별 상품 목록 */}
          <Route
            path="/products/:category"
            element={<ProductList />}
          />

          {/* 연말 GIFT 추천 */}
          <Route
            path="products/year-end-gift"
            element={<ProductYearEndGift />}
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
            path="/brand/journal/:id"
            element={<BrandDetail type="journal" />}
          />

          <Route
            path="/brand/news"
            element={<News />}
          />

          <Route
            path="/brand/news/:id"
            element={<BrandDetail type="news" />}
          />

          <Route
            path="/brand/store"
            element={<Store />}
          />

          {/* ==============================
              커뮤니티
          ============================== */}

          <Route
            path="/community"
            element={<Notice key="notice-list" />}
          />

          <Route
            path="/community/notice"
            element={<Notice key="notice-list" />}
          />

          <Route
            path="/community/notice/:noticeId"
            element={<Notice key="notice-detail" />}
          />

          <Route
            path="/community/faq"
            element={<Faq />}
          />

          <Route
            path="/community/review"
            element={<Review />}
          />

          <Route
            path="/community/promotion"
            element={<Promotion />}
          />

          <Route
            path="/community/promotion/:promotionId"
            element={<PromotionDetail />}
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

          {/* 비회원 배송조회 결과 (이 탭에서 조회를 마쳤을 때만) · 주문 완료 */}
          <Route
            path="/guest-order/view"
            element={<GuestDeliveryPage />}
          />

          <Route
            path="/order-complete"
            element={<OrderCompletePage />}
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
              element={<DashboardPage />}
            />

            {/* 주문·배송 조회 및 요청 */}

            <Route
              path="orders"
              element={<OrdersPage key="orders" />}
            />

            <Route
              path="orders/:orderId"
              element={<OrderDetailPage key="order" />}
            />

            <Route
              path="requests"
              element={<RequestsPage />}
            />

            {/* 쿠폰·적립금 */}

            <Route
              path="benefits"
              element={<BenefitsPage />}
            />

            {/* 최근 본 상품 */}

            <Route
              path="recent"
              element={
                <AccountActivity
                  key="recent"
                  kind="recent"
                />
              }
            />

            {/* 나의 게시글 */}

            <Route
              path="posts"
              element={
                <AccountActivity
                  key="posts"
                  kind="posts"
                />
              }
            />

            {/* 회원정보 관리 */}

            <Route
              path="profile"
              element={<ProfilePage />}
            />

            {/* 배송지 관리 */}

            <Route
              path="addresses"
              element={<AddressBook />}
            />

            <Route
              path="addresses/new"
              element={<AddressForm />}
            />

          </Route>

          {/* 미구현 페이지 */}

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
