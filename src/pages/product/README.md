# 적용 방법
기존 product 폴더에 덮어쓰기. json은 기존 위치에 있다면 product-catalog-data.js import 경로만 변경.
라우터에 /products → Product, /products/:category → ProductList 등록. 기존 collection, gift 경로 유지. 상품 상세 링크는 /products/detail/:id로 가정했으므로 기존 상세 라우터에 맞춰 ProductCatalogCard.jsx 두 Link 수정. 메가메뉴 제품 링크는 /products.
리뷰 데이터가 없어 리뷰순 비활성화. 신상품순은 ID 내림차순 근사. 4인 수 시리즈는 하위 ID 누락으로 상품명 보완. 가격은 JSON 원본. 이미지 원격 URL 사용. 전체 앱 및 이미지 파일 미제공으로 브라우저 통합 테스트 미실시.
