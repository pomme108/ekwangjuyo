import { useState } from 'react'
import { ReviewProductCard } from './ReviewProductCard'
import reviewData from './review-data.json'
import { giftProducts } from '../product/product-gift-data'

const giftProductsById = new Map(giftProducts.map(product => [product.id, product]))
const pageSize = 12
const reviewCount = product => product.reviewCount ?? product.reviews.length
// Order published in the official store’s monthly Best Items section.
const bestItemIds = [7830, 8133, 8811, 8813, 8142, 8658, 8473, 8804, 8306, 8812, 8414, 8805, 8421, 8654, 7810, 8608, 8263, 7827, 8139, 8661, 8300, 8119]
const bestItemRanks = new Map(bestItemIds.map((id, index) => [id, index]))
const bestItemRank = product => bestItemRanks.get(product.productId) ?? bestItemIds.length
const sorts = {
  가나다순: (a, b) => a.productName.localeCompare(b.productName, 'ko'),
  추천순: (a, b) => bestItemRank(a) - bestItemRank(b) || reviewCount(b) - reviewCount(a),
  리뷰순: (a, b) =>
    reviewCount(b) - reviewCount(a) ||
    (b.averageRating ?? -1) - (a.averageRating ?? -1),
}
const imagePath = '/images/community/review/'

export const ReviewProduct = ({ onOpenReview }) => {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('추천순')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [page, setPage] = useState(1)
  const keyword = query.trim().toLocaleLowerCase()
  const products = reviewData.products.filter(product =>
    product.productName.toLocaleLowerCase().includes(keyword) ||
      product.reviews.some(review => review.summary.toLocaleLowerCase().includes(keyword))
  ).sort(sorts[sort])
  const pageCount = Math.ceil(products.length / pageSize)

  function updateQuery(value) {
    setQuery(value)
    setPage(1)
  }

  return (
    <div className="review-product">
      <div id="review-product-search" className="review-search-panel" hidden={!isSearchOpen}>
        <div className="review-search-field" role="search">
          <input type="search" aria-label="구매후기 검색" placeholder="텍스트를 입력해주세요"
            value={query} onChange={event => updateQuery(event.target.value)} />
          <button type="button" className="review-search-clear" aria-label="검색어 지우기" onClick={() => updateQuery('')}>
            <img src={imagePath + 'review-search-clear.svg'} alt="" />
          </button>
          <img src={imagePath + 'review-search.svg'} alt="" />
        </div>
      </div>
      <div className="review-sort" aria-label="구매후기 정렬">
        {Object.keys(sorts).map(option => (
          <button key={option} type="button" aria-pressed={sort === option}
            onClick={() => { setSort(option); setPage(1) }}>{option}</button>
        ))}
        <button type="button" className="review-product-search-toggle"
          aria-controls="review-product-search" aria-expanded={isSearchOpen}
          onClick={() => setIsSearchOpen(open => !open)}>
          제품검색
          <img src={imagePath + 'review-filter-arrow.svg'} alt="" />
        </button>
      </div>
      {products.length === 0 && <p role="status">검색 결과가 없습니다.</p>}
      <div className="review-product-grid">
        {products.slice((page - 1) * pageSize, page * pageSize).map(product => (
          <ReviewProductCard key={product.productId} product={product}
            giftProduct={giftProductsById.get(product.productId)} onOpenReview={onOpenReview} />
        ))}
      </div>
      {pageCount > 1 && (
        <nav className="review-pagination" aria-label="구매후기 페이지">
          <button type="button" aria-label="이전 페이지" disabled={page === 1} onClick={() => setPage(page - 1)}>‹</button>
          {Array.from({ length: pageCount }, (_, index) => (
            <button key={index} type="button" aria-current={page === index + 1 ? 'page' : undefined}
              onClick={() => setPage(index + 1)}>{index + 1}</button>
          ))}
          <button type="button" aria-label="다음 페이지" disabled={page === pageCount} onClick={() => setPage(page + 1)}>›</button>
        </nav>
      )}
    </div>
  )
}
