import { Link } from 'react-router-dom'
import './scss/product-category.scss'

import { categoryItems } from './product-catalog-data'

export const ProductCategory = () => {
  return (
    <section className="product-category">
      {/* 전체 제품 제목 */}
      <div className="product-category-title">
        <h2>광주요 전체 제품</h2>
        <p>쓰임에 따라 만나는 광주요의 다양한 그릇.</p>
      </div>

      {/* 제품 카테고리 목록 */}
      <div className="product-category-list">
        {categoryItems.map((item) => (
          <ProductCategoryCard
            key={item.id}
            item={item}
          />
        ))}
      </div>
    </section>
  )
}
export const ProductCategoryCard = ({ item }) => {
  return (
    <Link className="product-category-card" to={`/products/${item.id}`}>
      {/* 카테고리 이미지 */}
      <div className="product-category-card-image">
        <img
          src={item.image}
          alt={item.name}
        />
      </div>

      {/* 카테고리 이름 */}
      <p className="product-category-card-name">
        {item.name}
      </p>
    </Link>
  )
}
