import { Link } from 'react-router-dom'
import { RollingText } from '../../components/layout/RollingText'
import './scss/gift.scss'

const giftItems = [
  {
    id: 1,
    name: '결혼 선물',
    image: 'wedding.png',
    path: '/products/gift?purpose=%EA%B2%B0%ED%98%BC',
    type: 'wedding',
  },
  {
    id: 2,
    name: '집들이 선물',
    image: 'housewarming.png',
    path: '/products/gift?purpose=%EC%A7%91%EB%93%A4%EC%9D%B4',
    type: 'housewarming',
  },
]

const giftServices = [
  {
    id: 1,
    name: '선물 서비스 안내',
    icon: 'gift-service.svg',
    path: '/products/detail/7263',
  },
  {
    id: 2,
    name: '포장 안내',
    icon: 'gift-package.svg',
    path: '/community/faq?question=gift-wrapping',
  },
  {
    id: 3,
    name: '배송 안내',
    icon: 'gift-delivery.svg',
    path: '/community/faq?question=delivery-time',
  },
]

export const Gift = () => {
  return (
    <section className="gift">

      <div className="gift__inner">

        <div className="gift__content">

          {/* 왼쪽 메인 선물 이미지 */}
          <Link
            to="/products/gift"
            className="gift__banner"
          >
            <img
              className="gift__banner-image"
              src="/images/main/gift/gift-banner.jpg"
              alt="광주요 보자기 선물 포장"
            />

            <img
              className="gift__logo"
              src="/images/main/gift/gift-logo.png"
              alt="광주요"
            />

            <div className="gift__banner-text">

              <p className="gift__banner-label">
                Gwangjuyo Gift
              </p>

              <h3 className="gift__banner-heading">
                마음을 담아 전하는 선물
              </h3>

            </div>
          </Link>

          {/* 오른쪽 선물 추천 영역 */}
          <div className="gift__detail">

            <div className="gift__header">

              <div className="gift__text">

                <h2 className="gift__heading">
                  어떤 날, 어떤 선물
                </h2>

                <p className="gift__description">
                  소중한 사람과 순간에 어울리는
                  선물을 찾아보세요.
                </p>

              </div>

              <Link
                to="/products/gift"
                className="gift__more"
              >
                <RollingText>선물 고르기</RollingText>
                {' '}
                <span aria-hidden="true">→</span>
              </Link>

            </div>

            {/* 결혼 선물 / 집들이 선물 */}
            <div className="gift__products">

              {giftItems.map((item) => (
                <Link
                  key={item.id}
                  to={item.path}
                  className="gift__product"
                >

                  <div
                    className={`
                      gift__product-image
                      gift__product-image--${item.type}
                    `}
                  >
                    <picture>
                      {item.type === 'housewarming' && (
                        <source media="(744px <= width <= 1024px), (width >= 1800px)" srcSet="/images/main/gift/housewarming-desktop.png" />
                      )}
                      <img src={`/images/main/gift/${item.image}`} alt={item.name} />
                    </picture>
                  </div>

                  <p className="gift__product-name">
                    {item.name} <span>→</span>
                  </p>

                </Link>
              ))}

            </div>

          </div>

        </div>

        {/* 하단 선물 서비스 안내 */}
        <div className="gift__services">

          {giftServices.map((service) => (
            <Link
              key={service.id}
              to={service.path}
              className="gift__service"
            >
              <img
                src={`/images/icon/${service.icon}`}
                alt=""
              />

              <RollingText>{service.name}</RollingText>

            </Link>
          ))}

        </div>

      </div>

    </section>
  )
}
