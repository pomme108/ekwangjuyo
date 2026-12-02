import { useState } from 'react'
import { ProductIntro } from './ProductIntro'
import { ProductNav } from './ProductNav'
import { ProductGiftBanner } from './ProductGiftBanner'
import { ProductGiftFilter } from './ProductGiftFilter'
import { ProductGiftSort } from './ProductGiftSort'
import { ProductGiftCard } from './ProductGiftCard'
import { giftProducts } from './product-gift-data'
import './scss/product-gift.scss'

const sortProducts = {
  newest: () => 0,
  name: (first, second) => first.name.localeCompare(second.name, 'ko'),
  lowest: (first, second) => first.price - second.price,
  highest: (first, second) => second.price - first.price
}

export const ProductGift = () => {
  const [price, setPrice] = useState(0)
  const [purpose, setPurpose] = useState('전체')
  const [sort, setSort] = useState('newest')
  const visibleProducts = giftProducts
    .filter(item => !price || item.priceGroups?.includes(price))
    .filter(item => purpose === '전체' || item.purposes?.includes(purpose))
    .sort(sortProducts[sort])

  return (
    <main className="product product-gift">
      <ProductIntro breadcrumb="선물세트">
        <ProductGiftBanner />
      </ProductIntro>
      <ProductNav />
      <section className="product-gift__section" aria-labelledby="gift-heading">
        <div className="product-gift__heading">
          <h1 id="gift-heading">선물세트</h1>
          <p>전통의 깊이부터 현대의 감각까지, 광주요가 담아낸 아름다움.</p>
        </div>
        <div id="gift-products">
          <ProductGiftFilter price={price} purpose={purpose} onPrice={setPrice} onPurpose={setPurpose} />
          <ProductGiftSort sort={sort} count={visibleProducts.length} onSort={setSort} />
          {visibleProducts.length > 0 ? (
            <div className="product-gift__grid">
              {visibleProducts.map(item => <ProductGiftCard key={item.id} item={item} />)}
            </div>
          ) : (
            <p className="product-gift__empty">선택한 조건에 맞는 상품이 없어요.</p>
          )}
        </div>
      </section>
    </main>
  )
}
