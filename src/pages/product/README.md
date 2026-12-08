# product 폴더 교체 안내
기존 src/pages/product 폴더를 백업한 후 이 폴더로 교체하세요. 단순 덮어쓰기는 삭제 대상 파일을 남깁니다.
App.jsx 라우터와 src/json/gwangjuyo-products.json은 변경하지 않았습니다.
삭제된 컴포넌트의 외부 import가 있다면 아래 새 위치로 수정하세요.
- product-color-utils → product-catalog-data
- ProductCategoryCard → ProductCategory
- ProductGiftBanner, ProductGiftFilter → ProductGift
- ProductGiftSort, ProductColorGallery → ProductGiftCard
- 삭제된 gift 관련 SCSS 4개 → scss/product-gift.scss
- product-category-card.scss: 폴더 내 import 없음, 현재 카드 마크업과 다른 이전 스타일
- css/: 폴더 내 import 없는 생성 CSS/빈 파일. 외부 참조 여부 확인 필요.
전체 앱, 전역 SCSS 진입점 및 빌드 환경 미제공으로 외부 import 및 브라우저 렌더링 검증은 하지 못했습니다.
