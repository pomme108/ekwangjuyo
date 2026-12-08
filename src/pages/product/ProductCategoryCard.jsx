import { Link } from 'react-router-dom'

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