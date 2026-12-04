import React from 'react'
import reviewData from './review-data.json'
import { useState } from 'react'
import { ReviewPhotoModal } from './ReviewPhotoModal'
import './scss/review-photo-list.scss'

const photoReviews = reviewData.products.flatMap(product =>
    product.reviews.flatMap((review, index) => {
        const firstImage = review.images?.find(Boolean) || review.image
        if (!firstImage && !review.videoUrl) return []
        return [{
            id: `${product.productId}-${index}`,
            product,
            review,
            firstImage,
        }]
    })
)

const pageSize = 12

const sortReviews = {
    최신순: (a, b) =>
        (Date.parse(b.review.date) || 0) - (Date.parse(a.review.date) || 0),

    추선순: (a, b) =>
        (b.review.rating ?? b.product.averageRating ?? 0) -
        (a.review.rating ?? a.product.averageRating ?? 0),

    리뷰순: (a, b) =>
        (b.product.reviewCount ?? b.product.reviews.length) -
        (a.product.reviewCount ?? a.product.reviews.length),
}
export const ReviewPhoto = () => {
    const [query, setQuery] = useState('')
    const [sort, setSort] = useState('최신순')
    const [page, setPage] = useState(1)
    const [searchOpen, setSearchOpen] = useState(false)
    const [activeReview, setActiveReview] = useState(null)
    const keyword = query.trim().toLocaleLowerCase()
    const results = photoReviews
        .filter(({ product, review }) =>
            `${product.productName} ${review.summary ?? ''}`
                .toLocaleLowerCase()
                .includes(keyword)
        )
        .sort(sortReviews[sort])
    const pageCount = Math.ceil(results.length / pageSize)
    const visibleReviews = results.slice((page - 1) * pageSize, page * pageSize)
    return (
        <>
            <div id="photo-review-search" className="review-search-panel" hidden={!searchOpen}>
                <div className="review-search-field" role="search">
                    <input
                        type="search"
                        aria-label="사진별 후기 검색"
                        placeholder="텍스트를 입력해주세요"
                        value={query}
                        onChange={event => {
                            setQuery(event.target.value)
                            setPage(1)
                        }}
                    />
                </div>
            </div>

            <div className="review-sort" aria-label="사진별 후기 정렬">
                {Object.keys(sortReviews).map(option => (
                    <button
                        key={option}
                        type="button"
                        aria-pressed={sort === option}
                        onClick={() => {
                            setSort(option)
                            setPage(1)
                        }}
                    >
                        {option}
                    </button>
                ))}

                <button
                    type="button"
                    className="review-product-search-toggle"
                    aria-expanded={searchOpen}
                    aria-controls="photo-review-search"
                    onClick={() => setSearchOpen(open => !open)}
                >
                    제품검색
                    <img src="/images/community/review/review-filter-arrow.svg" alt="" />
                </button>
            </div>

            {results.length === 0 && <p role="status">검색 결과가 없습니다.</p>}
            <div className='review-photo-list'>
                {visibleReviews.map(({ id, product, review, firstImage }) => {
                    const productImage = product.image ?? product.colorVariants?.[0]?.image
                    const rating = review.rating ?? product.averageRating
                    const videoPreview = review.videoThumbnailUrl ?? review.videoUrl
                    return (
                        <article className='photo-review-card' key={id}>
                            <button type="button" className='photo-review-card__media' aria-haspopup="dialog" aria-label={`${product.productName} ${review.videoUrl ? '동영상' : '사진'}후기 열기`}
                                onClick={() => setActiveReview({ product, review, productImage })}
                            >
                                {review.videoUrl ? (
                                    <>
                                        <video src={videoPreview} muted playsInline preload="metadata" />
                                        <span className='photo-review-card__play' aria-hidden="true">
                                            ▶
                                        </span>
                                    </>
                                ) : (
                                    <img
                                        src={firstImage}
                                        alt={`${product.productName} 구매후기 사진`}
                                        loading='lazy'
                                    />
                                )}
                            </button>
                            <div className='photo-review-card__body'>
                                <p className='photo-review-card__label'>광주요 포토리뷰</p>
                                {review.title && <h2>{review.title}</h2>}
                                <p className='photo-review-card__summary'>{review.summary}</p>
                                {rating != null && (
                                    <p className='photo-review-card__rating'>
                                        <img src="/images/community/review/review-modal-star.svg" alt="" />
                                        <span className='sr-only'>
                                            {review.rating != null ? '후기 평점' : '상품 평균 평점'}
                                        </span>
                                        {rating.toFixed(1)}
                                    </p>
                                )}
                            </div>
                            <a className='photo-review-card__product' href={product.officialProductUrl}>
                                {productImage && <img src={productImage} alt="" loading='lazy' />}
                                <span>{product.productName}</span>
                            </a>
                        </article>
                    )
                })}
            </div>
            {pageCount > 1 && (
                <nav className='review-pagination' aria-label="사진별 후기 페이지">
                    <button
                        type="button"
                        aria-label="이전 페이지"
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                    >
                        ‹
                    </button>
                    {Array.from({ length: pageCount }, (_, index) => index + 1).map(number => (
                        <button
                            key={number}
                            type="button"
                            aria-current={page === number ? 'page' : undefined}
                            onClick={() => setPage(number)}>
                            {number}
                        </button>
                    ))}
                    <button
                        type="button"
                        aria-label="다음 페이지"
                        disabled={page === pageCount}
                        onClick={() => setPage(page + 1)}>
                        ›
                    </button>
                </nav>
            )}
            {activeReview && (
                <ReviewPhotoModal
                    product={activeReview.product}
                    productImage={activeReview.productImage}
                    initialReview={activeReview.review}
                    onClose={() => setActiveReview(null)}
                />
            )}
        </>
    )
}
