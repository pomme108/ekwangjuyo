import { useNavigate } from 'react-router-dom'
import './scss/product-category-card.scss'

export const ProductCategoryCard = ({ item }) => {
  const navigate = useNavigate()

  const handleClick = () => {
    navigate(`/products/${item.id}`)
  }

  return (
    <article className="product-category-card">
      <button
        type="button"
        className="product-category-button"
        onClick={handleClick}
      >
        <div className="product-category-image">
          <img
            src={item.image}
            alt={item.name}
          />
        </div>

        <h3>{item.name}</h3>
      </button>
    </article>
  )
}