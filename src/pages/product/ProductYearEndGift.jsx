import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import reviewData from '../community/review-data.json'
import { ProductGiftCard, ProductGiftSort } from './ProductGiftCard'
import { catalog } from './product-catalog-data'
import cupSeries from './cup-series-data.json'
import cupsAndMugs from './cup-mug-data.json'
import riceBowlSets from './rice-bowl-set-data.json'
import plates from './plate-data.json'
import { teaSets } from './tea-set-data'
import './scss/product-year-end-gift.scss'

const image = file => `/images/product/gift/year-end-${file}`
const detail = id => `/products/detail/${id}`

const categories = [
  { id: 'gift', label: '추천 GIFT 제품', offer: 24 },
  { id: 'dam', label: '담 시리즈', offer: 20 },
  { id: 'seon', label: '선 시리즈', offer: 25 },
]

const featured = [
  {
    id: 8813,
    name: '꽃과 함께 전하는 작은 각호',
    description: '작은 그릇에 담은 커다란 마음',
    price: '45,000원',
    image: 'featured-wolbaek.jpg',
  },
  {
    id: 8139,
    name: '담 시리즈 소리잔 2P',
    intro: '한땀한땀 물레의 결을 따라 나타낸 고유한 문양',
    description: '소중한 사람과 나누는 향긋한 순간',
    price: '35,000원',
    discount: 35,
    image: 'featured-dam.png',
  },
  {
    id: 8663,
    name: '선 시리즈 2인 공기대접 세트',
    description: '따뜻한 마음으로 채우는 연말의 식탁',
    price: '75,200원',
    discount: 20,
    image: 'featured-seon.png',
  },
]

const designProducts = [
  [8133, '미 시리즈 소리잔 2P', 46000, 24, 35000],
  [8812, '[보자기 포장] 미 시리즈 소리잔 2P', 54000, 20, 43000],
  [8132, '미 시리즈 소리잔 4P', 92000, 24, 70000],
  [8139, '담 시리즈 소리잔 2P', 46000, 24, 35000],
  [8811, '[보자기 포장] 담 시리즈 소리잔 2P', 54000, 20, 43000],
  [8802, '목부용 담화 소리잔 2P', 66000, 15, 56100],
  [8654, '미 시리즈 여울잔 2P', 54000, 26, 40000],
  [8621, '매듭잔 2P', 44000, 18, 36000],
  [8169, '미 시리즈 구슬잔 2P', 42000, 19, 34000],
  [8168, '미 시리즈 구슬잔 4P', 84000, 19, 68000],
  [8608, '담 시리즈 낮은 머그 300ML 2P', 44000, 18, 36000],
  [8422, '미각 사과형 2인 다기 세트 6P', 177000, 18, 145000],
  [7830, '[NEW] 미각 설백 복주머니형 2인 다관 세트 (6p)+패키지', 177000, 18, 145000],
  [8813, '작은 각호 (+목부용 담화 종이꽃)', 52000, 13, 45000],
  [8803, '목부용 담화 원형 턱 접시 2P (15cm, 20cm)', 72000, 15, 61200],
  [8804, '목부용 담화 원형 턱 접시 25cm', 58000, 15, 49300],
].map(([id, name, originalPrice, discount, price]) => ({
  id,
  name,
  originalPrice,
  discount,
  price,
}))

const listProductsById = new Map(
  [...cupSeries.products, ...cupsAndMugs, ...riceBowlSets, ...plates, ...teaSets]
    .map(item => [item.id, item])
)

const reviewCounts = new Map(
  reviewData.products.map(product => [product.productId, product.reviews.length])
)

const products = [
  ...designProducts,
  ...[8663, 8661, 8667].map(id => {
    const product = catalog.products.find(item => item.id === id)
    return {
      id,
      name: product.name,
      price: product.selling_price,
    }
  }),
].map(item => {
  const listItem = listProductsById.get(item.id)
  const product = catalog.products.find(entry => entry.id === item.id)

  return {
    ...item,
    soldOut: item.id === 8804 || product.availability === 'OutOfStock',
    image: listItem?.image ?? product.listing_image ?? product.main_image,
    colorVariants: listItem?.colorVariants,
    colors: listItem?.colorVariants?.length || listItem?.colors,
  }
})

const comparators = {
  name: (a, b) => a.name.localeCompare(b.name, 'ko'),
  lowest: (a, b) => a.price - b.price,
  highest: (a, b) => b.price - a.price,
  reviews: (a, b) => (reviewCounts.get(b.id) ?? 0) - (reviewCounts.get(a.id) ?? 0),
}

export const ProductYearEndGift = () => {
  const [active, setActive] = useState(1)
  const [paused, setPaused] = useState(false)
  const [category, setCategory] = useState('gift')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setTimeout(() => {
      setActive(current => (current + 1) % featured.length)
    }, 4500)

    return () => window.clearTimeout(timer)
  }, [active, paused])

  const filtered = products.filter(item =>
    category === 'gift'
      ? designProducts.some(product => product.id === item.id)
      : item.name.includes(category === 'dam' ? '담 시리즈' : '선 시리즈')
  )

  if (comparators[sort]) filtered.sort(comparators[sort])

  const pageSize = 16
  const pageCount = Math.ceil(filtered.length / pageSize)

  return (
    <main className="year-end-gift">
      <section className="year-end-gift__hero" aria-labelledby="year-end-gift-title">
        <img src={image('hero.png')} alt="" fetchPriority="high" />

        {['left', 'right'].map(side => (
          <picture key={side} className={`year-end-gift__snow-${side}`}>
            <source
              media="(width > 1200px)"
              srcSet={image(`desktop-snow-${side}.svg`)}
            />
            <img src={image(`hero-snow-${side}.svg`)} alt="" />
          </picture>
        ))}

        <div>
          <h1 id="year-end-gift-title">마음을 담아, 오래도록 기억될 선물</h1>
          <p>한 해의 고마움을 광주요의 그릇에 담아 전하세요.</p>
        </div>
      </section>

      <section className="year-end-gift__featured" aria-labelledby="year-end-featured-title">
        <h2 id="year-end-featured-title">소중한 사람을 위한 추천 GIFT</h2>
        <p>일상을 아름답게 채워줄 선물을 특별한 가격으로 만나보세요.</p>

        <div
          className="year-end-gift__carousel"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setPaused(false)
            }
          }}
        >
          {[-1, 0, 1].map(offset => {
            const item = featured[(active + offset + featured.length) % featured.length]

            return (
              <article
                key={item.id}
                className="year-end-gift__feature"
                data-position={offset}
                inert={offset !== 0}
                aria-hidden={offset !== 0 || undefined}
              >
                <div className="year-end-gift__feature-photo">
                  <img src={image(item.image)} alt="" />
                  {item.discount && <span>{item.discount}%</span>}
                </div>

                <div className="year-end-gift__feature-copy">
                  {item.intro && (
                    <p className="year-end-gift__feature-intro">{item.intro}</p>
                  )}

                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <p>
                    {item.discount && <strong>{item.discount}%</strong>} {item.price}
                  </p>

                  <Link to={detail(item.id)}>자세히 보기 →</Link>
                </div>

                <div
                  className="promotion-banner__pagination"
                  role="group"
                  aria-label="추천 선물 배너 선택"
                >
                  {featured.map((gift, index) => (
                    <button
                      key={gift.id}
                      type="button"
                      className={`promotion-banner__dot${active === index ? ' is-active' : ''}`}
                      aria-label={`${index + 1}번째 추천 선물`}
                      aria-current={active === index ? 'true' : undefined}
                      onClick={() => setActive(index)}
                    />
                  ))}
                </div>
              </article>
            )
          })}

          <button
            type="button"
            className="year-end-gift__previous"
            aria-label="이전 추천 선물"
            onClick={() => setActive(current => (current + featured.length - 1) % featured.length)}
          >
            ‹
          </button>
          <button
            type="button"
            className="year-end-gift__next"
            aria-label="다음 추천 선물"
            onClick={() => setActive(current => (current + 1) % featured.length)}
          >
            ›
          </button>
        </div>
      </section>

      <section className="year-end-gift__categories" aria-labelledby="year-end-categories-title">
        <h2 id="year-end-categories-title">취향에 맞는 연말 선물을 만나보세요</h2>
        <p>선물부터 시리즈별 혜택까지, 세 가지 특별한 제안</p>

        <div role="group" aria-label="연말 선물 분류">
          {categories.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.id}
              onClick={() => {
                setCategory(item.id)
                setPage(1)
              }}
            >
              <span className="year-end-gift__category-photo">
                <picture>
                  <source
                    media="(width > 1200px)"
                    srcSet={image(`desktop-category-${item.id}.png`)}
                  />
                  <img src={image(`category-${item.id}.png`)} alt="" />
                </picture>
                <img src={image('ribbon.png')} alt="" />
              </span>

              <span>{item.label}</span>
              <strong>최대 {item.offer}%</strong>
            </button>
          ))}
        </div>
      </section>

      <section className="year-end-gift__products" aria-label="연말 선물 상품">
        <ProductGiftSort
          sort={sort}
          count={filtered.length}
          onSort={value => {
            setSort(value)
            setPage(1)
          }}
          supportsReviewSort
        />

        <div className="product-gift__grid">
          {filtered.slice((page - 1) * pageSize, page * pageSize).map(item => (
            <ProductGiftCard
              key={item.id}
              item={item}
              detailPath={detail(item.id)}
              showColorCount
            />
          ))}
        </div>

        {pageCount > 1 && (
          <nav className="year-end-gift__pages" aria-label="연말 선물 목록 페이지">
            <button
              type="button"
              aria-label="이전 페이지"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              ›
            </button>

            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                type="button"
                aria-current={page === index + 1 ? 'page' : undefined}
                onClick={() => setPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}

            <button
              type="button"
              aria-label="다음 페이지"
              disabled={page === pageCount}
              onClick={() => setPage(page + 1)}
            >
              ›
            </button>
          </nav>
        )}
      </section>
    </main>
  )
}