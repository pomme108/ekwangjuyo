import './scss/product-gift-banner.scss'

export const ProductGiftBanner = () => (
  <div className="product-gift-banner">
    <div className="product-gift-banner__offers" aria-label="연말 선물 추천">
      <strong>연말 GIFT 추천</strong>
      <div className="product-gift-banner__offer">추천 GIFT 제품 <span>~24%</span></div>
      <div className="product-gift-banner__offer">담 시리즈 <span>~20%</span></div>
      <div className="product-gift-banner__offer">선 시리즈 <span>~35%</span></div>
    </div>
    <img className="product-gift-banner__snow" src="/images/product/gift/snow.svg" alt="" />
    <div className="product-gift-banner__boxes" aria-hidden="true">
      <img src="/images/product/gift/boxes.png" alt="" />
      {Array.from({ length: 18 }, (_, index) => (
        <span
          className="product-gift-banner__box-flake"
          key={index}
          style={{
            '--flake-left': (5 + index * 31 % 89) + '%',
            '--flake-size': (2 + index % 3) + 'px',
            '--flake-top': (4 + index * 23 % 91) + '%',
            '--flake-duration': (2.5 + index % 3 * 0.5) + 's',
            '--flake-delay': (-index * 0.43) + 's',
          }}
        />
      ))}
    </div>
  </div>
)
