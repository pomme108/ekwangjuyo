# Product 정리본

- src/pages/product 폴더 전체를 백업 후 교체하세요. 덮어쓰기만 하면 삭제 대상 파일이 남습니다.
- src/json에는 ZIP의 두 JSON만 덮어쓰거나 추가하세요. 다른 JSON은 유지합니다.
- 기존 라우터의 Product, ProductList, ProductCollection, ProductCollectionList, ProductGift, ProductYearEndGift, ProductDetail, ProductShowroom 파일 경로는 유지합니다.
- 외부에서 아래 삭제 모듈을 직접 import했다면 경로를 변경하세요.
  - product-categories, product-collections, product-catalog-data, product-color-utils → product-catalog-data
  - objet-data, spoon-rest-data, tea-set-data, wonho-data → product-category-data
  - ProductGiftBanner, ProductGiftFilter → ProductGift
  - ProductGiftSort → ProductGiftCard
  - ProductCategoryCard → ProductCategory
  - DinnerwareSets → ProductList
- 원본 src/json 상품 409개는 그대로 유지하며 storefront에 카테고리/컬렉션/선물 목록 설정을 통합했습니다.
- showroom-models.json은 별도 3D 모델 설정으로 src/json에 이동했습니다.
- CSS/SCSS는 외부 import 여부를 확인할 수 없어 유지했습니다.
