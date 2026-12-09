# 적용 방법
기존 product 폴더에 JSX 2개와 scss 파일을 복사합니다. 기존 ProductGift.jsx는 product(5).zip 기준 수정본입니다. 최신 파일이 다르면 배너 Link 부분만 반영하세요.
라우터의 기존 MainLayout 하위에 다음 경로를 추가합니다.
import { ProductYearEndGift } from './pages/product/ProductYearEndGift' // 실제 경로에 맞게 수정
<Route path="products/year-end-gift" element={<ProductYearEndGift />} />
기존 JSON은 직전 제공한 파일을 src/json/gwangjuyo-products.json에 적용합니다.
배너 원본 이미지 미제공: public/images/product/gift/year-end-hero.webp 및 year-end-category-bg.webp를 배치하세요. 메인 배너 이미지는 텍스트 없는 원본을 사용하세요. 추천 슬라이드와 카테고리 썸네일은 현재 JSON 상품 이미지로 대체됩니다.
