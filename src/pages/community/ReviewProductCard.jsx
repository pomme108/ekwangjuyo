import { Link } from 'react-router-dom'
import { useState } from 'react'
import { ProductColorGallery } from '../product/ProductColorGallery'
import { ReviewPhotoModal } from './ReviewPhotoModal'

export const ReviewProductCard = ({ product, giftProduct, onOpenReview }) => {
  const [activeReview, setActiveReview] = useState(null)
  const colorVariants = product.colorVariants ?? giftProduct?.colorVariants
  const image = product.image ?? giftProduct?.image
  const imagePath = '/images/community/review/'
  const reviewPath = `/community/review?product=${product.productId}`

  return (
    <article className="review-product-card">

      {/* 상품 이미지 */}
      {(image || colorVariants?.length > 0) && (
        <div className="review-product-image">
          {colorVariants?.length ? (
            <ProductColorGallery name={product.productName} colors={colorVariants} imageLink={reviewPath} />
          ) : (
            <Link className="review-product-image__link" to={reviewPath} aria-label={`${product.productName} 상품별 후기 보기`}>
              <img src={image} alt={product.productName} loading="lazy" />
            </Link>
          )}
        </div>
      )}

      {/* 상품 정보 */}
      <div className="review-product-info">
        <h2 className="review-product-name" title={product.productName}>
          <Link to={reviewPath}><span>{product.productName}</span></Link>
        </h2>

        <p className="review-product-price">
          {product.localPriceKrw.toLocaleString()}원
        </p>

        {/* 후기 개수 */}
        <div className="review-product-rating">
          <img className="review-star" src="/images/main/review/review-rating.svg" alt="" />
          <span className="review-score">
            {product.averageRating?.toFixed(1) ?? "\u2014"}
          </span>

          <span className="review-count">
            리뷰 {product.reviews.length.toLocaleString('ko-KR')}개
          </span>
        </div>
      </div>

      {/* 상품별 후기 목록 */}
      <div className="review-product-comments">
        {product.reviews.slice(0, 3).map((review, index) => (
          <div
            className="review-comment"
            key={`${product.productId}-${index}`}
          >
            {review.videoUrl ? (
              <button type="button" className="review-comment-photo review-video-trigger" aria-haspopup="dialog" aria-label="구매 후기 동영상 보기" onClick={() => setActiveReview(review)}>
                <video src={review.videoThumbnailUrl ?? review.videoUrl} autoPlay loop muted playsInline preload="metadata" aria-hidden="true" />
                <span aria-hidden="true">▶</span>
              </button>
            ) : review.image ? (
              <button type="button" className="review-comment-photo" aria-haspopup="dialog" aria-label="구매 후기 사진 크게 보기" onClick={() => setActiveReview(review)}>
                <img src={review.image} alt="" loading="lazy" />
              </button>
            ) : (
              <div className="review-text-icon">
                <img
                  src={`${imagePath}review-text.svg`}
                  alt="텍스트 후기"
                />
              </div>
            )}

            <p className={review.sourceUrl?.endsWith("#prd-review") ? "review-summary-multiline" : undefined}><button type="button" className="review-summary-link" onClick={() => onOpenReview(product.productId, index)}>{review.summary}</button></p>
          </div>
        ))}
      </div>

      {activeReview && (
        <ReviewPhotoModal product={product} productImage={image ?? colorVariants?.[0]?.image} initialReview={activeReview} onClose={() => setActiveReview(null)} />
      )}
    </article>
  )
}