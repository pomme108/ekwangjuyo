import { useProductWidth } from './ProductPagination'
import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import reviewData from '../community/review-data.json'
import { ProductGiftSort } from './ProductGiftCard'
import { ProductCatalogCard } from './ProductCatalogCard'
import './scss/product-list.scss'
import { catalog } from './product-catalog-data'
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

const groupIds = { gift: 1311, dam: 1312, seon: 1313 }
const products = catalog.products.filter(p => p.category_ids?.includes(1310))
const reviewCounts = new Map((reviewData.products || []).map(p => [Number(p.productId), p.reviews?.length || 0]))
const giftImageIds = new Set([7830, 8133, 8139, 8169, 8422, 8608, 8621, 8654, 8813])
const cardProduct = (p, category) => {
  const fixed = p.year_end_gift?.main_image || (giftImageIds.has(Number(p.id)) ? `/images/product/gift/year-end/gift-${p.id}.png` : null)
  const main = fixed || p.listing_image || p.main_image
  const hover = fixed ? null : [p.hover_image, ...(p.hover_images || []), ...(p.gallery_images || [])].find(url => url && url !== main)
  return { ...p, listing_image: main, hover_image: hover, fixedGiftImage: Boolean(fixed), yearEndCard: true, hideSeriesChip: !fixed && (category === 'dam' || category === 'seon') }
}

const comparators = {
  newest: (a, b) => Number(b.id) - Number(a.id),
  name: (a, b) => a.name.localeCompare(b.name, 'ko'),
  lowest: (a, b) => a.price - b.price,
  highest: (a, b) => b.price - a.price,
  reviews: (a, b) => (Number(b.review_count) || reviewCounts.get(b.id) || 0) - (Number(a.review_count) || reviewCounts.get(a.id) || 0),
}

export const ProductYearEndGift = () => {
  const [active, setActive] = useState(1)
  const [position, setPosition] = useState(featured.length + 1)
  const [moving, setMoving] = useState(false)
  const lock = useRef(false)
  const move = delta => {
    if (lock.current || !delta) return
    const next = (active + delta + featured.length) % featured.length
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(next); setPosition(featured.length + next); return
    }
    lock.current = true
    setMoving(true); setPosition(v => v + delta); setActive(next)
  }
  useEffect(() => {
    if (!moving) return
    const timer = window.setTimeout(() => {
      setMoving(false); setPosition(featured.length + active); lock.current = false
    }, 650)
    return () => window.clearTimeout(timer)
  }, [moving, active])
  const [paused, setPaused] = useState(false)
  const gesture = useRef(null)
  const [dragging, setDragging] = useState(false)
  const suppressClick = useRef(false)
  const [dragOffset, setDragOffset] = useState(0)
  const finishDrag = (event, cancelled = false) => {
    const g = gesture.current
    if (!g || g.id !== event.pointerId) return
    gesture.current = null
    setDragOffset(0)
    setDragging(false)
    setPaused(false)
    if (g.dragging) {
      suppressClick.current = true
      const dx = event.clientX - g.x
      if (!cancelled && Math.abs(dx) >= 30) move(dx < 0 ? 1 : -1)
    }
  }
  const carouselRef = useRef(null)
  const touchHandlers = useRef(null)
  touchHandlers.current = {
    start(event) {
      if (event.touches.length !== 1 || event.target.closest('button')) return
      const t = event.changedTouches[0]
      suppressClick.current = false
      if (lock.current) {
        lock.current = false
        setMoving(false)
        setPosition(featured.length + active)
      }
      gesture.current = { id: t.identifier, x: t.clientX, y: t.clientY, dragging: false, touch: true }
      setPaused(true)
    },
    move(event) {
      const g = gesture.current
      if (!g?.touch) return
      if (event.touches.length !== 1) {
        finishDrag({ pointerId: g.id, clientX: g.x }, true)
        return
      }
      const t = Array.from(event.touches).find(t => t.identifier === g.id)
      if (!t) return
      const dx = t.clientX - g.x, dy = t.clientY - g.y
      if (!g.dragging && Math.max(Math.abs(dx), Math.abs(dy)) < 8) return
      if (!g.dragging && Math.abs(dy) >= Math.abs(dx)) {
        finishDrag({ pointerId: g.id, clientX: t.clientX }, true)
        return
      }
      if (event.cancelable) event.preventDefault()
      g.dragging = true
      setDragging(true)
      setDragOffset(dx)
    },
    end(event) {
      const g = gesture.current
      if (!g?.touch) return
      const t = Array.from(event.changedTouches).find(t => t.identifier === g.id)
      if (!t) return
      finishDrag({ pointerId: g.id, clientX: t.clientX }, event.type === 'touchcancel')
    },
  }
  useEffect(() => {
    const el = carouselRef.current
    if (!el) return
    const start = e => touchHandlers.current.start(e)
    const move = e => touchHandlers.current.move(e)
    const end = e => touchHandlers.current.end(e)
    el.addEventListener('touchstart', start, { passive: true })
    el.addEventListener('touchmove', move, { passive: false })
    el.addEventListener('touchend', end)
    el.addEventListener('touchcancel', end)
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', end)
    }
  }, [])
  const [category, setCategory] = useState('gift')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setTimeout(() => {
      move(1)
    }, 4500)

    return () => window.clearTimeout(timer)
  }, [active, paused])

  const filtered = products.filter(item => item.category_ids.includes(groupIds[category]))

  if (comparators[sort]) filtered.sort(comparators[sort])

  const width = useProductWidth()
  const pageSize = width <= 800 ? Math.max(1, filtered.length) : width <= 1024 ? 12 : 16
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)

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
          <h1 id="year-end-gift-title"><span>마음을 담아,</span>{' '}<span>오래도록 기억될 선물</span></h1>
          <p>한 해의 고마움을 광주요의 그릇에 담아 전하세요.</p>
        </div>
      </section>

      <section className="year-end-gift__featured" aria-labelledby="year-end-featured-title">
        <h2 id="year-end-featured-title">소중한 사람을 위한 추천 GIFT</h2>
        <p>일상을 아름답게 채워줄 선물을 특별한 가격으로 만나보세요.</p>

        <div
          className="year-end-gift__carousel"
          ref={carouselRef}
          data-dragging={dragging}
          onPointerEnter={event => { if (event.pointerType === 'mouse') setPaused(true) }}
          onPointerLeave={event => {
            if (event.pointerType !== 'mouse') return
            if (gesture.current && !gesture.current.dragging) finishDrag(event, true)
            else if (!gesture.current) setPaused(false)
          }}
          onPointerDown={event => {
            suppressClick.current = false
            if (event.pointerType !== 'mouse' || event.isPrimary === false || event.button !== 0 || event.target.closest('button')) return
            if (lock.current) {
              lock.current = false
              setMoving(false)
              setPosition(featured.length + active)
            }
            gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false }
            setPaused(true)
          }}
          onPointerMove={event => {
            const g = gesture.current
            if (event.pointerType !== 'mouse' || !g || g.id !== event.pointerId) return
            const dx = event.clientX - g.x
            const dy = event.clientY - g.y
            if (!g.dragging && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
              finishDrag(event, true); return
            }
            if (!g.dragging && Math.abs(dx) > 8) {
              g.dragging = true
              setDragging(true)
              if (event.currentTarget.hasPointerCapture?.(event.pointerId) === false) {
                event.currentTarget.setPointerCapture(event.pointerId)
              }
            }
            if (g.dragging) setDragOffset(dx)
          }}
          onPointerUp={event => { if (event.pointerType === 'mouse') finishDrag(event) }}
          onPointerCancel={event => { if (event.pointerType === 'mouse') finishDrag(event, true) }}
          onLostPointerCapture={event => { if (event.pointerType === 'mouse') finishDrag(event, true) }}
          onDragStart={event => event.preventDefault()}
          onClickCapture={event => {
            if (suppressClick.current && event.detail !== 0) {
              event.preventDefault(); event.stopPropagation(); suppressClick.current = false
            }
          }}
          onFocus={() => setPaused(true)}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setPaused(false)
            }
          }}
        >
          <div className="year-end-gift__viewport">
          <div className="year-end-gift__track" style={{ '--slide-position': position, '--drag-offset': `${dragOffset}px`, transition: moving && !dragging ? 'transform 600ms cubic-bezier(.22,.61,.36,1)' : 'none' }}>
            {[...featured, ...featured, ...featured].map((item, index) => {
              const offset = index - position

              return (
                <article
                  key={`${item.id}-${index}`}
                  className="year-end-gift__feature"
                  data-position={offset}
                  inert={offset !== 0}
                  aria-hidden={offset !== 0 || undefined}
                >
                  <div className="year-end-gift__feature-photo">
                    <Link to={detail(item.id)} aria-label={item.name}><img src={image(item.image)} alt="" draggable={false} /></Link>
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

                </article>
              )
            })}
          </div>

          </div>

          <button
            type="button"
            className="year-end-gift__previous"
            aria-label="이전 추천 선물"
            onClick={() => move(-1)}
          >
            <img src="/images/icon/promotion-arrow.svg" alt="" />
          </button>
          <button
            type="button"
            className="year-end-gift__next"
            aria-label="다음 추천 선물"
            onClick={() => move(1)}
          >
            <img src="/images/icon/promotion-arrow.svg" alt="" />
          </button>
        </div>
        <div
          className="year-end-gift__pagination"
          role="group"
          aria-label="추천 선물 배너 선택"
        >
          {featured.map((gift, index) => (
            <button
              key={gift.id}
              type="button"
              className={`year-end-gift__dot${active === index ? ' is-active' : ''}`}
              aria-label={`${index + 1}번째 추천 선물`}
              aria-current={active === index ? 'true' : undefined}
              onClick={() => move(index - active)}
            />
          ))}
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
                  <img
                    src={image(
                      item.id === 'gift'
                        ? category === item.id
                          ? 'desktop-category-gift.png'
                          : 'category-gift.png'
                        : category === item.id
                          ? `category-${item.id}-line.png`
                          : `desktop-category-${item.id}.png`
                    )}
                    alt=""
                  />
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

        <ul className="product-catalog-grid product-gift__grid">
          {filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(item => (
            <ProductCatalogCard key={item.id} product={cardProduct(item, category)} />
          ))}
        </ul>

        {pageCount > 1 && (
          <nav className="year-end-gift__pages" aria-label="연말 선물 목록 페이지">
            <button
              type="button"
              aria-label="이전 페이지"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              ‹
            </button>

            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                type="button"
                aria-current={currentPage === index + 1 ? 'page' : undefined}
                onClick={() => setPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}

            <button
              type="button"
              aria-label="다음 페이지"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              ›
            </button>
          </nav>
        )}
      </section>
    </main>
  )
}