import { ProductCategoryCard } from './ProductCategoryCard'
import './scss/product-category.scss'

const categoryItems = [
  {
    id: 'dinnerware-set',
    name: '그릇세트',
    image: '/images/product/dinnerware-set.png'
  },
  {
    id: 'cup-series',
    name: '잔 시리즈',
    image: '/images/product/cup-series.png'
  },
  {
    id: 'rice-soup-bowl-set',
    name: '공기대접 세트',
    image: '/images/product/rice-soup-bowl-set.png'
  },
  {
    id: 'bowl',
    name: '볼',
    image: '/images/product/bowl.png'
  },
  {
    id: 'sauce-dish',
    name: '종지',
    image: '/images/product/sauce-dish.png'
  },
  {
    id: 'side-dish',
    name: '찬기',
    image: '/images/product/side-dish.png'
  },
  {
    id: 'plate',
    name: '접시',
    image: '/images/product/plate.png'
  },
  {
    id: 'cup',
    name: '잔/머그',
    image: '/images/product/cup.png'
  },
  {
    id: 'tea-set',
    name: '다기/주기',
    image: '/images/product/tea-set.png'
  },
  {
    id: 'spoon-rest',
    name: '수저받침',
    image: '/images/product/spoon-rest.png'
  },
  {
    id: 'wonho',
    name: '원호',
    image: '/images/product/wonho.png'
  },
  {
    id: 'objet',
    name: '기타/오브제',
    image: '/images/product/objet.png'
  }
]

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