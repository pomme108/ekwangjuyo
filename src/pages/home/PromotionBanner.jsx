import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './scss/promotion-banner.scss';

const promotionItems = [
  {
    id: 1,
    title: ['광주요와 함께 마음을', '나누는 따뜻한 연말 식탁'],
    discount: '24% OFF',
    image: '/images/main/promotion/holiday-table.jpg',
    link: '/community/promotion/holiday',
  },
  {
    id: 2,
    title:['접이 시리즈 런칭', '한복 저고리 깃의 선을 담다'],
    discount: '10% OFF',
    image: '/images/main/promotion/promotion-02.jpg',
    link: '/community/promotion/jeobi',
  },
  {
    id: 3,
    title: ['선 시리즈', '런칭 프로모션'],
    discount: '20% OFF',
    image: '/images/main/promotion/promotion-03.png',
    link: '/community/promotion/26473',
  },
];

export default function PromotionBanner() {
  const [slide, setSlide] = useState({ activeIndex: 0, previousIndex: null, direction: 1 });
  const { activeIndex, previousIndex, direction } = slide;

  function move(direction, destination) {
    setSlide(current => {
      const next = destination ?? (current.activeIndex + direction + promotionItems.length) % promotionItems.length;
      if (next === current.activeIndex) return current;
      return { activeIndex: next, previousIndex: current.activeIndex, direction };
    });
  }

  useEffect(() => {
    const timer = setTimeout(() => move(1), 4000);
    return () => clearTimeout(timer);
  }, [activeIndex]);

  return (
    <section className="promotion-banner">
      <div className="promotion-banner__container">

        {/* 이전 버튼 */}
        <button
          type="button"
          className="promotion-banner__arrow promotion-banner__arrow--prev"
          onClick={() => move(-1)}
          aria-label="이전 프로모션"
        >
          <picture>
            <source media="(744px <= width <= 1024px)" srcSet="/images/icon/promotion-tablet-prev.svg" />
            <img src="/images/icon/promotion-arrow.svg" alt="" />
          </picture>
        </button>

        {/* 프로모션 콘텐츠 */}
        <div className="promotion-banner__viewport" data-direction={direction === 1 ? 'next' : 'previous'}>
          {(previousIndex === null ? [activeIndex] : [previousIndex, activeIndex]).map(index => {
            const item = promotionItems[index];
            const outgoing = index === previousIndex;
            return (
              <div
                key={item.id}
                className={`promotion-banner__inner${outgoing ? ' is-exiting' : previousIndex !== null ? ' is-entering' : ''}`}
                inert={outgoing}
                aria-hidden={outgoing || undefined}
                onAnimationEnd={event => {
                  if (!outgoing || event.target !== event.currentTarget) return;
                  setSlide(current => current === slide ? { ...current, previousIndex: null } : current);
                }}
              >

                <div className="promotion-banner__image">
                  <img
                    src={item.image}
                    alt={item.title.join(' ')}
                  />
                </div>

                <div className="promotion-banner__content">
                  <div className="promotion-banner__text">
                    <h2 className="promotion-banner__title">
                      {item.title.map((line, index) => (
                        <span key={index}>{line}</span>
                      ))}
                    </h2>

                    <p className="promotion-banner__discount">
                      <span>일부상품</span>
                      <strong>{item.discount}</strong>
                    </p>
                  </div>

                  <Link
                    to={item.link}
                    className="promotion-banner__more"
                  >
                    <span>더 보기</span>
                    <img
                      src="/images/icon/promotion-plus.svg"
                      alt=""
                    />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* 다음 버튼 */}
        <button
          type="button"
          className="promotion-banner__arrow promotion-banner__arrow--next"
          onClick={() => move(1)}
          aria-label="다음 프로모션"
        >
          <picture>
            <source media="(744px <= width <= 1024px)" srcSet="/images/icon/promotion-tablet-next.svg" />
            <img src="/images/icon/promotion-arrow.svg" alt="" />
          </picture>
        </button>

      </div>

      {/* 페이지네이션 */}
      <div className="promotion-banner__pagination">
        {promotionItems.map((item, index) => (
          <button
            type="button"
            key={item.id}
            className={`promotion-banner__dot ${
              activeIndex === index ? 'is-active' : ''
            }`}
            onClick={() => move(index > activeIndex ? 1 : -1, index)}
            aria-label={`${index + 1}번째 프로모션`}
            aria-current={activeIndex === index}
          />
        ))}
      </div>
    </section>
  );
}
