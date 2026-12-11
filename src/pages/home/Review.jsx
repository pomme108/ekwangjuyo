import { useRef, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { RollingText } from '../../components/layout/RollingText';
import { ReviewPhotoModal } from '../community/ReviewPhotoModal';
import reviewData from '../community/review-data.json';
import { StoryIntro } from './StoryTitle';
import './scss/review.scss';

const reviewItems = reviewData.products
  .flatMap(product => product.reviews.flatMap((review, index) => {
    const image = review.images?.find(Boolean) || review.image;
    if (!image) return [];

    return [{
      id: `${product.productId}-${index}`,
      image,
      product,
      review,
      title: review.title || product.productName,
      description: review.summary,
      rating: review.rating ?? product.averageRating,
      date: Date.parse(review.date) || 0,
    }];
  }))
  .sort((a, b) => b.date - a.date)
  .slice(0, 6);

// 하단 스크롤바 너비 비율
const THUMB_RATIO = 0.2766;

export default function Review() {
  const scrollRef = useRef(null);
  const progressRef = useRef(null);

  // 이미지 드래그 상태
  const dragRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
  });

  // 하단 스크롤바 드래그 상태
  const progressDragRef = useRef({
    isDown: false,
    offsetX: 0,
  });

  const [activeReview, setActiveReview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScroll, setCanScroll] = useState(false);

  // 스크롤 위치 연동
  const handleScroll = useCallback(() => {
    const slider = scrollRef.current;

    if (!slider) return;

    const maxScroll =
      slider.scrollWidth - slider.clientWidth;

    setCanScroll(maxScroll > 0);

    setScrollProgress(
      maxScroll > 0
        ? Math.max(
            0,
            Math.min(1, slider.scrollLeft / maxScroll)
          )
        : 0
    );
  }, []);

  // 화면 크기 변경 감지
  useEffect(() => {
    const slider = scrollRef.current;

    if (!slider) return;

    const observer = new ResizeObserver(handleScroll);

    observer.observe(slider);

    handleScroll();

    return () => observer.disconnect();
  }, [handleScroll]);

  // =============================
  // 이미지 드래그
  // =============================

  const handlePointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) {
      return;
    }

    const slider = scrollRef.current;

    if (!slider || !canScroll) return;

    dragRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: slider.scrollLeft,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.isDown) return;

    const slider = scrollRef.current;

    if (!slider) return;

    const distance =
      e.clientX - dragRef.current.startX;
    if (!slider.hasPointerCapture(e.pointerId)) {
      if (Math.abs(distance) < 5) return;
      slider.setPointerCapture(e.pointerId);
      setIsDragging(true);
    }

    slider.scrollLeft =
      dragRef.current.scrollLeft - distance;
  };

  const handlePointerUp = (e) => {
    dragRef.current.isDown = false;

    setIsDragging(false);

    const slider = scrollRef.current;

    if (
      slider &&
      slider.hasPointerCapture(e.pointerId)
    ) {
      slider.releasePointerCapture(e.pointerId);
    }
  };

  // =============================
  // 하단 스크롤바 드래그
  // =============================

  const moveProgress = (clientX) => {
    const slider = scrollRef.current;
    const progress = progressRef.current;

    if (!slider || !progress) return;

    const rect = progress.getBoundingClientRect();

    // 피그마 스크롤바 너비 27.66%
    const thumbWidth = rect.width * THUMB_RATIO;

    const maxTravel = rect.width - thumbWidth;

    if (maxTravel <= 0) return;

    const position =
      clientX -
      rect.left -
      progressDragRef.current.offsetX;

    const ratio = Math.max(
      0,
      Math.min(1, position / maxTravel)
    );

    const maxScroll =
      slider.scrollWidth - slider.clientWidth;

    slider.scrollLeft = ratio * maxScroll;

    setScrollProgress(ratio);
  };

  // 스크롤바 드래그 시작
  const handleProgressDown = (e) => {
    if (!canScroll || e.button !== 0) return;

    const progress = progressRef.current;

    if (!progress) return;

    e.preventDefault();

    const rect = progress.getBoundingClientRect();

    const thumbWidth = rect.width * THUMB_RATIO;

    const thumbLeft =
      scrollProgress * (rect.width - thumbWidth);

    const clickPosition = e.clientX - rect.left;

    const isThumb =
      clickPosition >= thumbLeft &&
      clickPosition <= thumbLeft + thumbWidth;

    progressDragRef.current = {
      isDown: true,
      offsetX: isThumb
        ? clickPosition - thumbLeft
        : thumbWidth / 2,
    };

    progress.setPointerCapture(e.pointerId);

    moveProgress(e.clientX);
  };

  // 스크롤바 드래그 이동
  const handleProgressMove = (e) => {
    if (!progressDragRef.current.isDown) return;

    moveProgress(e.clientX);
  };

  // 스크롤바 드래그 종료
  const handleProgressUp = (e) => {
    progressDragRef.current.isDown = false;

    const progress = progressRef.current;

    if (
      progress &&
      progress.hasPointerCapture(e.pointerId)
    ) {
      progress.releasePointerCapture(e.pointerId);
    }
  };

  // 키보드 스크롤 조작
  const handleProgressKeyDown = (e) => {
    const slider = scrollRef.current;

    if (!slider || !canScroll) return;

    switch (e.key) {
      case 'ArrowLeft':
        slider.scrollLeft -= 50;
        break;

      case 'ArrowRight':
        slider.scrollLeft += 50;
        break;

      case 'Home':
        slider.scrollLeft = 0;
        break;

      case 'End':
        slider.scrollLeft =
          slider.scrollWidth - slider.clientWidth;
        break;

      default:
        return;
    }

    e.preventDefault();
  };

  return (
    <section className="review">

      {/* 왼쪽 제목 영역 */}
      <StoryIntro className="review__heading">
        <h2 className="review__title">
          함께 만든 순간의 기록
        </h2>

        <p className="review__description">
          고객님들의 솔직한 후기를 포토리뷰로 담았어요.
        </p>
      </StoryIntro>

      {/* 더보기 버튼 */}
      <Link
        to="/community/review"
        className="review__more"
      >
        <RollingText>더보기</RollingText>

        <img
          src="/images/icon/review-plus.svg"
          alt=""
        />
      </Link>

      {/* 오른쪽 리뷰 영역 */}
      <div className="review__gallery">

        {/* 가로 스크롤 이미지 목록 */}
        <div
          ref={scrollRef}
          className={`review__slider ${
            isDragging ? 'is-dragging' : ''
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onLostPointerCapture={handlePointerUp}
          onScroll={handleScroll}
          tabIndex={0}
          aria-label="포토리뷰 목록"
        >
          {reviewItems.map((item) => (
            <article
              key={item.id}
              className="review__card"
            >

              <button
                type="button"
                className="review__card-trigger"
                aria-haspopup="dialog"
                aria-label={item.title + ' 리뷰 열기'}
                onClick={() => setActiveReview(item)}
              />

              {/* 리뷰 이미지 */}
              <img
                className="review__image"
                src={item.image}
                alt={item.title}
                draggable={false}
                loading="lazy"
              />

              {/* 검정색 오버레이 */}
              <div className="review__overlay" />

              {/* 리뷰 내용 */}
              <div className="review__info">
                <h3 className="review__product">
                  {item.title}
                </h3>

                <p className="review__comment">
                  {item.description}
                </p>
                {item.rating != null && (
                  <div className="review__rating">
                    <img src="/images/community/review/review-modal-star.svg" alt="" />
                    <span>{item.rating.toFixed(1)}</span>
                  </div>
                )}
              </div>

            </article>
          ))}
        </div>

        {/* 하단 스크롤바 */}
        <div
          ref={progressRef}
          className="review__progress"
          onPointerDown={handleProgressDown}
          onPointerMove={handleProgressMove}
          onPointerUp={handleProgressUp}
          onPointerCancel={handleProgressUp}
          onLostPointerCapture={handleProgressUp}
          onKeyDown={handleProgressKeyDown}
          role="slider"
          tabIndex={canScroll ? 0 : -1}
          aria-label="리뷰 가로 스크롤"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(scrollProgress * 100)}
          aria-disabled={!canScroll}
        >
          <div className="review__progress-track">

            <div
              className="review__progress-bar"
              style={{
                width: `${THUMB_RATIO * 100}%`,
                left: `${scrollProgress * (1 - THUMB_RATIO) * 100}%`,
              }}
            />

          </div>
        </div>

      </div>
      {activeReview && (
        <ReviewPhotoModal
          product={activeReview.product}
          productImage={activeReview.product.image ?? activeReview.product.colorVariants?.[0]?.image}
          initialReview={activeReview.review}
          onClose={() => setActiveReview(null)}
        />
      )}
    </section>
  );
}
