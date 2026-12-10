import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ReviewVideoPlayer } from './ReviewVideoPlayer'
import './scss/review-photo-modal.scss'

const icon = name => '/images/community/review/review-modal-' + name + '.svg'
const pageSize = 5
const reviewColorSwatches = {
  담백색: '#e0dedc',
  담회색: '#b5b2ab',
  담녹색: '#c2c7b7',
  연홍색: '#e6c7c7',
  설백: '#f6f4ee',
}

export const ReviewPhotoModal = ({ product, productImage, initialReview, onClose }) => {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const videoRef = useRef(null)
  const [review, setReview] = useState(initialReview)
  const [mediaIndex, setMediaIndex] = useState(0)
  const related = product.reviews.filter(item => item.videoUrl || item.image || item.images?.length)
  const [page, setPage] = useState(() => Math.max(0, Math.floor(related.indexOf(initialReview) / pageSize)))
  const [helpful, setHelpful] = useState(() => new Set())
  const images = review.images?.length ? review.images : [review.image].filter(Boolean)
  const media = images.map(src => ({ src, type: 'image' }))
  if (review.videoUrl) media.unshift({ src: review.videoUrl, type: 'video' })
  const currentMedia = media[mediaIndex]
  const previousReviewIndex = related.indexOf(review) - 1
  const previousReview = related[previousReviewIndex]
  const nextReviewIndex = related.indexOf(review) + 1
  const nextReview = related[nextReviewIndex]
  const hasNextMedia = mediaIndex < media.length - 1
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
  }

  function showNext() {
    if (hasNextMedia) {
      setMediaIndex(mediaIndex + 1)
      return
    }

    if (nextReview) {
      selectReview(nextReview)
      setPage(Math.floor(nextReviewIndex / pageSize))
    }
  }

  function showPrevious() {
    if (mediaIndex > 0) {
      setMediaIndex(mediaIndex - 1)
      return
    }

    if (!previousReview) return

    const photoCount = previousReview.images?.length
      || (previousReview.image ? 1 : 0)
    const videoCount = previousReview.videoUrl ? 1 : 0

    setReview(previousReview)
    setMediaIndex(photoCount + videoCount - 1)
    setPage(Math.floor(previousReviewIndex / pageSize))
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
      aria-label={review.videoUrl ? "동영상 후기" : "포토리뷰"}
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div className="review-photo-modal-layout">
        <button type="button" className="review-photo-close" ref={closeRef} onClick={onClose} aria-label="닫기">
          <img src={icon('close')} alt="" />
        </button>
        <section className="review-photo-gallery" aria-label="구매 후기 미디어">
          <div className="review-photo-viewer">
            {currentMedia?.type === 'video' && (
              <ReviewVideoPlayer key={currentMedia.src} videoRef={videoRef} src={currentMedia.src} />
            )}
            {currentMedia?.type === 'image' && (
              <img className="review-photo-main" src={currentMedia.src} alt="구매 후기 사진" />
            )}

            <>
              <button type="button" className="review-photo-previous" onClick={showPrevious} disabled={mediaIndex === 0 && !previousReview} aria-label={mediaIndex > 0 ? '이전 미디어' : '이전 리뷰'}><img src={icon('media-previous')} alt="" /></button>
              <button type="button" className="review-photo-next" onClick={showNext} disabled={!hasNextMedia && !nextReview} aria-label={hasNextMedia ? "다음 미디어" : "다음 리뷰"}><img src={icon('media-previous')} alt="" /></button>
            </>

          </div>
          <div className="review-photo-thumbnails">
            {media.map(({ src, type }, index) => (
              <button
                type="button"
                key={src}
                aria-label={type === 'video' ? '동영상 재생' : '사진 ' + (review.videoUrl ? index : index + 1)}
                aria-pressed={mediaIndex === index}
                onClick={() => {
                  setMediaIndex(index)
                  if (type === 'video' && mediaIndex === index) videoRef.current?.play().catch(() => { })
                }}
              >
                {type === 'video' ? (
                  <>
                    <video src={review.videoThumbnailUrl ?? src} muted playsInline preload="auto" aria-hidden="true" />
                    <img className="review-photo-video-play" src={icon('video-play')} alt="" />
                  </>
                ) : (
                  <img src={src} alt="" />
                )}
              </button>
            ))}
          </div>
        </section>
        <section className="review-photo-details" aria-label="구매 후기 내용">
          <div className="review-photo-details-intro">
            <header className="review-photo-product">
              {productImage && (
                <div className="review-photo-product-thumbnail" data-product-id={product.productId}>
                  <img src={Number(product.productId) === 8139 ? "/images/search/8139.webp" : productImage} alt="" />
                </div>
              )}
              <div>
                <h2><Link to={`/products/detail/${product.productId}`} onClick={onClose}>{product.productName}</Link></h2>
                {review.option && <p>{review.option}</p>}
                <p>{product.localPriceKrw.toLocaleString()}원 <span>리뷰 {product.reviews.length}</span></p>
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
          </div>
          {pageCount > 0 && (
            <section className="review-photo-related">
              <div className="review-photo-related-heading">
                <button type="button" className="review-photo-helpful" aria-pressed={helpful.has(review)} onClick={toggleHelpful}>
                  <img src={icon('heart')} alt="" /> 도움돼요
                </button>
                {review.attributes && (
                  <dl className="review-photo-attributes" aria-label="리뷰 정보">
                    <div>
                      <dt>사용 용도</dt>
                      <dd>{review.attributes.usage}</dd>
                    </div>
                    <div>
                      <dt>상차림</dt>
                      <dd>{review.attributes.tableSetting}</dd>
                    </div>
                    <div>
                      <dt>색상</dt>
                      <dd className="review-photo-attribute-colors">
                        {review.attributes.colors.length === 0 && '미확인'}
                        {review.attributes.colors.map(color => {
                          const swatch = product.colorVariants?.find(variant => variant.name === color)?.swatch ?? reviewColorSwatches[color]
                          return (
                            <span key={color}>
                              {swatch && <span className="review-photo-attribute-swatch" style={{ background: swatch }} aria-hidden="true" />}
                              {color}
                            </span>
                          )
                        })}
                      </dd>
                    </div>
                  </dl>
                )}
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
              </div>
              <div className="review-photo-related-grid">
                {related.slice(page * pageSize, (page + 1) * pageSize).map(item => {
                  const imageCount = item.images?.length || Number(Boolean(item.image))
                  const hasMultipleMedia = imageCount + Number(Boolean(item.videoUrl)) > 1

                  return (
                    <button type="button" key={product.reviews.indexOf(item)} onClick={() => selectReview(item)} aria-pressed={item === review} aria-label={item.summary}>
                      {item.videoUrl ? (
                        <video src={item.videoThumbnailUrl ?? item.videoUrl} muted playsInline preload="auto" aria-hidden="true" />
                      ) : (
                        <img src={item.image || item.images[0]} alt="" />
                      )}
                      {(item.videoUrl || hasMultipleMedia) && (
                        <span className="review-photo-related-badges" aria-hidden="true">
                          {item.videoUrl && <span><img src={icon('video-play')} alt="" /></span>}
                          {hasMultipleMedia && <span className="review-photo-related-multiple"><img src={icon('multiple')} alt="" /></span>}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </section>
          )}
        </section>
      </div>
    </dialog>
  )
}
