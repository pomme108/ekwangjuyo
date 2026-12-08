import { useLocation, useNavigate } from 'react-router-dom'

import './scss/product-nav.scss'

const categories = [
  {
    id: 'all',
    name: '전체상품',
    image: '/images/product/category-all.svg',
    activeImage: '/images/product/category-all-figma-active.svg',
    path: '/products'
  },
  {
    id: 'collection',
    name: '컬렉션',
    image: '/images/product/category-collection.svg',
    path: '/products/collection'
  },
  {
    id: 'gift',
    name: '선물세트',
    image: '/images/product/category-gift.svg',
    path: '/products/gift'
  }
]

export const ProductNav = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // 현재 페이지에 따른 활성 메뉴
  const activeCategory =
    pathname.startsWith('/products/collection')
      ? 'collection'
      : pathname.startsWith('/products/gift')
        ? 'gift'
        : 'all'

  return (
    <nav
      className="product-nav"
      aria-label="제품 카테고리"
    >
      {categories.map((category) => {
        const isActive = activeCategory === category.id

        return (
          <button
            key={category.id}
            type="button"
            className={`product-nav-item product-nav-item--${category.id} ${
              isActive ? 'active' : ''
            }`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => navigate(category.path)}
          >
            <div className="product-nav-icon">
              <img
                src={
                  category.id === 'all' && activeCategory === 'gift'
                    ? '/images/product/category-all-gift.svg'
                    : isActive && category.activeImage
                      ? category.activeImage
                      : category.image
                }
                alt=""
              />
            </div>

            <span>{category.name}</span>
          </button>
        )
      })}
    </nav>
  )
}