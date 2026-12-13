import { Link } from 'react-router-dom'

const asset = (name) => `/images/community/promotion/holiday-${name}`

const gifts = [
  {
    image: 'bag.png',
    title: '홀리데이 전용 쇼핑백',
    description: '특정 상품 구매 시 컨페티 에디션 쇼핑백을 무상으로 증정합니다.',
    note: '일부 세트 한정 · 소진 시 일반 쇼핑백 증정',
  },
  {
    image: 'cups.png',
    title: '함께 나누는 연말의 설렘',
    description: '광주요와 함께한 연말 사진 리뷰를 남기면 추첨을 통해 5명에게 구름 양띠 소리잔 2P를 드립니다.',
    note: '카카오톡 광주요에서 참여 · 12월 31일 발표 후 차주 발송',
  },
]

export const PromotionHoliday = () => (
  <>
    <img className="promotion-holiday__hero" src={asset('hero.png')} alt="광주요 2026 홀리데이" fetchPriority="high" />

    <section className="promotion-holiday__intro" aria-labelledby="holiday-intro-title">
      <p className="promotion-holiday__period">11.30 — 12.25</p>
      <img src={asset('festive.svg')} alt="Festive Moments" />
      <h2 id="holiday-intro-title">빛나는 순간, 마음을 담은 축복</h2>
      <p>한 해를 함께한 소중한 분에게<br />광주요의 연말 선물을 전해보세요.</p>
    </section>

    <section className="promotion-holiday__gifts" aria-labelledby="holiday-gifts-title">
      <h2 id="holiday-gifts-title">홀리데이 기프트</h2>
      {gifts.map(({ image, title, description, note }) => (
        <div className="promotion-holiday__gift" key={image}>
          <img src={asset(image)} alt="" loading="lazy" />
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
            <p className="promotion-holiday__note">{note}</p>
          </div>
        </div>
      ))}
    </section>

    <section className="promotion-holiday__banner" aria-labelledby="holiday-banner-title">
      <div className="promotion-holiday__banner-photo">
        <picture>
          <source media="(max-width: 700px)" srcSet={asset('gifts-mobile.png')} />
          <img src={asset('gifts.png')} alt="광주요 홀리데이 선물 상자와 도자기" loading="lazy" />
        </picture>
      </div>
      <div className="promotion-holiday__banner-copy">
        <img className="promotion-holiday__greeting" src={asset('greeting.svg')} alt="Merry Christmas" />
        <p className="promotion-holiday__mobile-greeting">MERRY CHRISTMAS</p>
        <h2 id="holiday-banner-title">연말 GIFT 추천</h2>
        <img className="promotion-holiday__divider" src={asset('divider.svg')} alt="" />
        <ul>
          <li>추천 GIFT 제품 <strong>~24%</strong></li>
          <li>담 시리즈 <strong>~20%</strong></li>
          <li>선 시리즈 <strong>~25%</strong></li>
        </ul>
        <Link to="/products/gift">상세페이지로 가기</Link>
      </div>
    </section>
  </>
)
