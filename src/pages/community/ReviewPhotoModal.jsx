import { useEffect, useRef, useState } from 'react'
import './scss/review-photo-modal.scss'

const icon = name => '/images/community/review/review-modal-' + name + '.svg'
const pageSize = 5

export const ReviewPhotoModal = ({ product, productImage, initialReview, onClose }) => {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const [review, setReview] = useState(initialReview)
  const [mediaIndex, setMediaIndex] = useState(0)
  const [page, setPage] = useState(0)
  const [helpful, setHelpful] = useState(() => new Set())
  const media = review.images?.length ? review.images : [review.image]
  const related = product.reviews.filter(item => item !== review && (item.image || item.images?.length))
  const pageCount = Math.ceil(related.length / pageSize)

  useEffect(() => {
    const dialog = dialogRef.current
    const trigger = document.activeElement
    dialog.showModal()
    closeRef.current.focus()
    return () => {
      dialog.close()
      trigger?.focus()
    }
  }, [])

  const selectReview = item => {
    setReview(item)
    setMediaIndex(0)
    setPage(0)
  }

  const toggleHelpful = () => {
    const next = new Set(helpful)
    if (next.has(review)) next.delete(review)
    else next.add(review)
    setHelpful(next)
  }

  return (
    <dialog
      ref={dialogRef}
      className="review-photo-modal"
      aria-label="포토리뷰"
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div className="review-photo-modal-layout">
        <button type="button" className="review-photo-close" ref={closeRef} onClick={onClose} aria-label="닫기">
          <img src={icon('close')} alt="" />
        </button>
        <section className="review-photo-gallery" aria-label="구매 후기 사진">
          <div className="review-photo-viewer">
            <img className="review-photo-main" src={media[mediaIndex]} alt={'구매 후기 사진 ' + (mediaIndex + 1)} />

            {media.length > 1 && (
              <>
                <button type="button" className="review-photo-previous" onClick={() => setMediaIndex(mediaIndex - 1)} disabled={mediaIndex === 0} aria-label="이전 사진"><img src={icon('media-previous')} alt="" /></button>
                <button type="button" className="review-photo-next" onClick={() => setMediaIndex(mediaIndex + 1)} disabled={mediaIndex === media.length - 1} aria-label="다음 사진"><img src={icon('media-previous')} alt="" /></button>
              </>
            )}
          </div>
          <div className="review-photo-thumbnails">
            {media.map((src, index) => (
              <button type="button" key={src} aria-label={'사진 ' + (index + 1)} aria-pressed={mediaIndex === index} onClick={() => setMediaIndex(index)}>
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        </section>
        <section className="review-photo-details" aria-label="구매 후기 내용">
          <header className="review-photo-product">
            {productImage && (
              <div className="review-photo-product-thumbnail">
                <img src={productImage} alt="" />
              </div>
            )}
            <div>
              <h2>{product.productName}</h2>
              <p>{product.localPriceKrw.toLocaleString()}원 <span>리뷰 {product.reviewCount ?? product.reviews.length}</span></p>
            </div>
          </header>
          {(review.rating != null || review.author || review.date) && (
            <div className="review-photo-meta">
              {review.rating != null && (
                <div className="review-photo-rating">
                  {Array.from({ length: Math.round(review.rating) }, (_, index) => <img key={index} src={icon('star')} alt="" />)}
                  <span>{review.rating.toFixed(1)}</span>
                </div>
              )}
              <p>{[review.author, review.date].filter(Boolean).join(' | ')}</p>
            </div>
          )}
          <div className="review-photo-copy">
            {review.title && <h3>{review.title}</h3>}
            <p>{review.summary}</p>
          </div>
          <button type="button" className="review-photo-helpful" aria-pressed={helpful.has(review)} onClick={toggleHelpful}>
            <img src={icon('heart')} alt="" /> 도움돼요
          </button>
          {pageCount > 0 && (
            <section className="review-photo-related">
              <header>
                <h3>이 상품의 다른 리뷰</h3>
                {pageCount > 0 && (
                  <div className="review-photo-pagination">
                    <span aria-live="polite">{page + 1}/{pageCount}</span>
                    <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="이전 리뷰 페이지"><img src={icon('page-previous')} alt="" /></button>
                    <button type="button" disabled={page === pageCount - 1} onClick={() => setPage(page + 1)} aria-label="다음 리뷰 페이지"><img src={icon('page-next')} alt="" /></button>
                  </div>
                )}
              </header>
              <div className="review-photo-related-grid">
                {related.slice(page * pageSize, (page + 1) * pageSize).map(item => (
                  <button type="button" key={product.reviews.indexOf(item)} onClick={() => selectReview(item)} aria-label={item.summary}>
                    <img src={item.image || item.images[0]} alt="" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </section>
      </div>
    </dialog>
  )
}
