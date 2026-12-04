import { useEffect, useRef, useState } from 'react'
import reviewData from './review-data.json'
import { giftProducts } from '../product/product-gift-data'
import './scss/review-list.scss'

const assetPath = '/images/community/review/'
const pageSize = 5
const giftsById = new Map(giftProducts.map(product => [product.id, product]))
const rows = reviewData.products.flatMap(product => {
  const gift = giftsById.get(product.productId)
  const thumbnail = product.image ?? product.colorVariants?.[0]?.image ?? gift?.image ?? gift?.colorVariants?.[0]?.image
  return product.reviews.map((review, index) => ({
    id: product.productId + '-' + index, product, review, thumbnail,
  }))
})
const byName = (a, b) => a.product.productName.localeCompare(b.product.productName, 'ko')
const byNewest = (a, b) =>
  (Date.parse(b.review.date ?? '') || 0) -
  (Date.parse(a.review.date ?? '') || 0) ||
  byName(a, b)

const rowsByNewest = [...rows].sort(byNewest)
const sorts = {
  최신순: byNewest,
  추천순: (a, b) => (b.review.rating ?? b.product.averageRating ?? 0) - (a.review.rating ?? a.product.averageRating ?? 0) || byName(a, b),
  리뷰순: (a, b) => (b.product.reviewCount ?? b.product.reviews.length) - (a.product.reviewCount ?? a.product.reviews.length) || byName(a, b),
}

const seoulDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
})
const dayMs = 86_400_000

function maskAuthor(author) {
  if (!author || author === '비회원' || author.startsWith('네이버 페이 ')) return author
  const chars = Array.from(author)
  const firstMask = chars.indexOf('*')
  const visibleLength = Math.min(4, firstMask < 0 ? chars.length : firstMask)
  return chars.slice(0, visibleLength).join('') + '*'.repeat(Math.max(1, chars.length - visibleLength))
}

function reviewAge(review, today) {
  const sourceDate = review.observedAge?.date ?? review.date
  if (!sourceDate) return ''
  const elapsed = (today - Date.parse(sourceDate)) / dayMs
  if (!Number.isFinite(elapsed)) return ''
  const days = Math.max(0, elapsed + (review.observedAge?.weeks ?? 0) * 7)
  if (days === 0) return '오늘 작성'
  if (days < 7) return days + '일 전 작성'
  return Math.floor(days / 7) + '주 전 작성'
}

export const ReviewList = ({ selectedReview }) => {
  const targetIndex = selectedReview ? rowsByNewest.findIndex(row => row.id === selectedReview) : -1
  const targetRow = targetIndex >= 0 ? rowsByNewest[targetIndex] : null
  const targetRef = useRef(null)

  useEffect(() => {
    targetRef.current?.focus({ preventScroll: true })
    targetRef.current?.scrollIntoView({ block: 'start' })
  }, [])
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [sort, setSort] = useState('최신순')
  const [page, setPage] = useState(() => Math.max(1, Math.floor(targetIndex / pageSize) + 1))

  const today = Date.parse(seoulDate.format(new Date()))
  const keyword = query.trim().toLocaleLowerCase()
  const matches = rows.filter(({ product, review }) =>
    product.productName.toLocaleLowerCase().includes(keyword) || review.summary.toLocaleLowerCase().includes(keyword),
  ).sort(sorts[sort])
  const pageCount = Math.ceil(matches.length / pageSize)
  const visible = matches.slice((page - 1) * pageSize, page * pageSize)
  const pageStart = Math.min(Math.max(1, page - 2), Math.max(1, pageCount - 4))

  function changePage(nextPage) {
    setPage(nextPage)
  }

  function changeQuery(value) {
    setQuery(value)
    changePage(1)
  }

  return (
    <div className="review-list">
      <div id="review-list-search" className="review-search-panel" hidden={!searchOpen}>
        <div className="review-search-field" role="search">
          <input type="search" aria-label="리스트 후기 검색" placeholder="텍스트를 입력해주세요"
            value={query} onChange={event => changeQuery(event.target.value)} />
          <button type="button" className="review-search-clear" aria-label="검색어 지우기" onClick={() => changeQuery('')}>
            <img src={assetPath + 'review-search-clear.svg'} alt="" />
          </button>
          <img src={assetPath + 'review-search.svg'} alt="" />
        </div>
      </div>
      <div className="review-sort" aria-label="구매후기 정렬">
        {Object.keys(sorts).map(option => (
          <button key={option} type="button" aria-pressed={sort === option}
            onClick={() => { setSort(option); changePage(1) }}>{option}</button>
        ))}
        <button type="button" className="review-product-search-toggle"
          aria-controls="review-list-search" aria-expanded={searchOpen}
          onClick={() => setSearchOpen(open => !open)}>
          제품검색 <img src={assetPath + 'review-filter-arrow.svg'} alt="" />
        </button>
      </div>

      <div className="review-list-entries">
        {!visible.length && <p role="status">검색 결과가 없습니다.</p>}
        {visible.map(({ id, product, review, thumbnail }) => {
          const rating = review.rating ?? product.averageRating
          const photos = review.images?.length ? review.images : [review.image].filter(Boolean)
          const rowImage = photos[0] ?? thumbnail
          const author = maskAuthor(review.author)
          const age = reviewAge(review, today)
          const series = product.productName.match(/^[^\s]+ 시리즈/)?.[0]
          return (
            <article key={id} className="review-list-entry" ref={id === targetRow?.id ? targetRef : null}
              tabIndex={id === targetRow?.id ? -1 : undefined}>
              <div className="review-list-author">
                {author && <span>{author}</span>}
                {age && (review.date ? <time dateTime={review.date}>{age}</time> : <span className="review-list-age">{age}</span>)}
              </div>
              <div className="review-list-content">
                {rating != null && (
                  <div className="review-list-rating" role="img"
                    aria-label={(review.rating != null ? '별점 ' : '상품 평균 평점 ') + rating.toFixed(1) + '점'}>
                    {Array.from({ length: 5 }, (_, index) => (
                      <img key={index} src={assetPath + (index < Math.round(rating) ? 'review-modal-star.svg' : 'review-list-star-empty.svg')} alt="" />
                    ))}
                  </div>
                )}
                <a className="review-list-product" href={product.officialProductUrl}>
                  {review.videoUrl ? (
                    <span className="review-list-video-preview">
                      <video
                        src={review.videoThumbnailUrl ?? review.videoUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        aria-hidden="true"
                      />
                      <span className="sr-only">동영상 후기</span>
                      <span className="review-list-video-play" aria-hidden="true">▶</span>
                    </span>
                  ) : (
                    rowImage && <img src={rowImage} alt="" loading="lazy" />
                  )}
                  <div>
                    {series && <span>{series}</span>}
                    <h2>{product.productName} <span aria-hidden="true">›</span></h2>
                  </div>
                </a>
                <div className="review-list-body">
                  <p>{review.summary}</p>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {pageCount > 1 && (
        <nav className="review-pagination" aria-label="리스트 후기 페이지">
          <button type="button" aria-label="이전 페이지" disabled={page === 1} onClick={() => changePage(page - 1)}>‹</button>
          {Array.from({ length: Math.min(5, pageCount) }, (_, index) => pageStart + index).map(number => (
            <button key={number} type="button" aria-current={page === number ? 'page' : undefined}
              onClick={() => changePage(number)}>{number}</button>
          ))}
          <button type="button" aria-label="다음 페이지" disabled={page === pageCount} onClick={() => changePage(page + 1)}>›</button>
        </nav>
      )}
    </div>
  )
}
