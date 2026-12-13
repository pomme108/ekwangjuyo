import { useLayoutEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../account/AccountContext'
import { categoryItems, catalog, giftProducts } from '../product/product-catalog-data'
import { maskAuthor, reviewAge, reviewToday } from './review-format'
import { ReviewPagination } from './ReviewPagination'
import { ReviewPhotoModal } from './ReviewPhotoModal'
import './scss/review-product-detail.scss'

const pageSize = 10
const levels = [5, 4, 3, 2, 1]
const star = '/images/community/review/review-modal-star.svg'
const time = review => Date.parse(review.date ?? '') || 0
const photo = review => review.image || review.images?.find(Boolean)
const countText = count => count.toLocaleString('ko-KR')

export function ReviewProductDetail({ product }) {
  const { user } = useAccount()
  const writePath = '/mypage/posts?write=' + encodeURIComponent(String(product.productId))
  const [sort, setSort] = useState('최신순')
  const [page, setPage] = useState(1)
  const [helpful, setHelpful] = useState([])
  const [activeReview, setActiveReview] = useState(null)

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [])
  const item = catalog.products.find(item => String(item.id) === String(product.productId))
  const category = categoryItems.find(category => item?.category_ids.includes(category.jsonId))
  const gift = giftProducts.find(item => String(item.id) === String(product.productId))
  const image = product.image ?? product.colorVariants?.[0]?.image ?? gift?.image ?? gift?.colorVariants?.[0]?.image ?? item?.main_image
  const rated = product.reviews.filter(review => review.rating != null)
  const average = product.averageRating ?? (rated.length ? rated.reduce((sum, review) => sum + Number(review.rating), 0) / rated.length : null)
  const reviews = product.reviews.map((review, index) => ({ review, index }))
  reviews.sort((a, b) => {
    if (sort === '추천순') return (Number(b.review.helpfulCount ?? 0) - Number(a.review.helpfulCount ?? 0)) || time(b.review) - time(a.review)
    if (sort === '리뷰순') return (Number(b.review.rating ?? 0) - Number(a.review.rating ?? 0)) || time(b.review) - time(a.review)
    return time(b.review) - time(a.review)
  })
  const today = reviewToday()
  const visible = reviews.slice((page - 1) * pageSize, page * pageSize)

  return (
    <main className="review-product-detail">
      <nav className="community-breadcrumb" aria-label="현재 위치">
        <Link to="/">홈</Link><span aria-hidden="true">/</span>
        <span>커뮤니티</span><span aria-hidden="true">/</span>
        <Link to="/community/review">구매후기</Link><span aria-hidden="true">/</span>
        <strong aria-current="page">상품별 후기</strong>
      </nav>
      <h1>상품별 후기</h1>

      <section className="review-product-detail__summary" aria-label="상품과 평점">
        <div className="review-product-detail__item">
          {image && <img src={image} alt="" />}
          <div className="review-product-detail__item-copy">
            {category && <p className="review-product-detail__category">{category.name}</p>}
            <h2>{product.productName}</h2>
            <p className="review-product-detail__caption">이 상품에 대한 구매후기만 모아봤어요.</p>
            <div className="review-product-detail__item-actions">
              {item && <Link className="review-product-detail__item-link" to={`/products/detail/${product.productId}`}>상품 상세 보기</Link>}
              <Link className="review-product-detail__item-link review-product-detail__write-link"
                to={user ? writePath : '/login'} state={user ? undefined : { from: writePath }}>리뷰 작성하기</Link>
            </div>
          </div>
        </div>

        <div className="review-product-detail__ratings">
          <div className="review-product-detail__score">
            <strong>{average == null ? '—' : Number(average).toFixed(1)}</strong>
            {average != null && <span className="review-product-detail__stars" aria-hidden="true">
              {Array.from({ length: Math.round(Number(average)) }, (_, index) => <img key={index} src={star} alt="" />)}
            </span>}
            <p className="review-product-detail__caption">총 {countText(reviews.length)}개의 후기</p>
          </div>
          <div className="review-product-detail__bars">
            {levels.map(level => {
              const total = rated.filter(review => Math.round(Number(review.rating)) === level).length
              return (
                <div key={level} className="review-product-detail__bar">
                  <span>{level}점</span>
                  <div className="review-product-detail__bar-track" role="meter"
                    aria-valuemin={0} aria-valuemax={rated.length || 1} aria-valuenow={total}
                    aria-label={`${level}점 후기 ${total}개`}>
                    <span style={{ width: `${total / (rated.length || 1) * 100}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <div className="review-product-detail__toolbar">
        <strong>전체후기 {countText(reviews.length)}개</strong>
        <div role="group" aria-label="후기 정렬">
          {['최신순', '추천순', '리뷰순'].map(option => (
            <button key={option} type="button" aria-pressed={sort === option} onClick={() => { setSort(option); setPage(1) }}>{option}</button>
          ))}
        </div>
      </div>
      <div>
        {visible.map(({ review, index }) => (
          <article key={index} className="review-product-detail__row">
            <div className="review-product-detail__author">
              <span>{maskAuthor(review.author) || '구매 고객'}</span>
              {review.date && <time dateTime={review.date} title={review.date}>{reviewAge(review, today)}</time>}
            </div>
            <div className="review-product-detail__body">
              {review.rating != null && <div className="review-product-detail__rating"><img src={star} alt="별점" />{Number(review.rating).toFixed(1)}</div>}
              {review.summary && <p>{review.summary}</p>}
              <button className="review-product-detail__helpful" type="button" aria-pressed={helpful.includes(index)}
                onClick={() => setHelpful(current => current.includes(index) ? current.filter(id => id !== index) : [...current, index])}>
                <img src="/images/community/review/review-modal-heart.svg" alt="" /> 도움돼요
              </button>
            </div>
            {(photo(review) || review.videoUrl) && (
              <button className="review-product-detail__photo" type="button" aria-haspopup="dialog" aria-label="구매 후기 미디어 크게 보기" onClick={() => setActiveReview(review)}>
                {review.videoUrl ? (
                  <>
                    <video src={review.videoThumbnailUrl ?? review.videoUrl} autoPlay loop muted playsInline preload="metadata" aria-hidden="true" />
                    <img className="review-product-detail__play" src="/images/community/review/review-modal-video-play.svg" alt="" />
                  </>
                ) : <img src={photo(review)} alt="" loading="lazy" />}
                {((review.images?.filter(Boolean).length || Number(Boolean(review.image))) + Number(Boolean(review.videoUrl))) > 1 && (
                  <span className="review-product-detail__multiple" title="여러 장의 후기 미디어">
                    <img src="/images/community/review/review-modal-multiple.svg" alt="여러 장의 후기 미디어" />
                  </span>
                )}
              </button>
            )}
          </article>
        ))}
      </div>
      <ReviewPagination page={page} pageCount={Math.ceil(reviews.length / pageSize)} onPageChange={setPage} label="상품별 후기 페이지" />
      {activeReview && <ReviewPhotoModal product={product} productImage={image} initialReview={activeReview} onClose={() => setActiveReview(null)} />}
    </main>
  )
}

