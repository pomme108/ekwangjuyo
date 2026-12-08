import './scss/product-gift-sort.scss'

const sortOptions = [
  ['newest', '신상품순'],
  ['name', '상품명순'],
  ['lowest', '낮은 가격순'],
  ['highest', '높은 가격순'],
  ['reviews', '리뷰순']
]

export const ProductGiftSort = ({ sort, count, onSort, supportsReviewSort = false }) => (
  <div className="product-gift-sort">
    <div className="product-gift-sort__options" role="group" aria-label="상품 정렬">
      {sortOptions.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={sort === id} disabled={id === 'reviews' && !supportsReviewSort} onClick={() => onSort(id)}>
          {label}
        </button>
      ))}
    </div>
    <p className="product-gift-sort__count" aria-live="polite"><span>{count}</span> Items</p>
  </div>
)
