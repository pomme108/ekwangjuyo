import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { catalog } from './product-catalog-data'
import { ProductCatalogCard } from './ProductCatalogCard'
import { ProductGiftSort } from './ProductGiftSort'
import './scss/product-list.scss'
import './scss/product-year-end-gift.scss'

const groups = [{ id: 1311, name: '추천 GIFT 제품', discount: 24 }, { id: 1312, name: '담 시리즈', discount: 20 }, { id: 1313, name: '선 시리즈', discount: 25 }]
const featuredIds = [8139, 8802, 8142, 8659]
const products = catalog.products.filter(p => p.category_ids?.includes(1310))
const featured = featuredIds.map(id => products.find(p => Number(p.id) === id)).filter(Boolean)
const price = p => Number(p.selling_price ?? p.price ?? 0)
const sorts = { newest: (a, b) => Number(b.id) - Number(a.id), name: (a, b) => a.name.localeCompare(b.name, 'ko'), lowest: (a, b) => price(a) - price(b), highest: (a, b) => price(b) - price(a), reviews: (a, b) => (Number(b.review_count) || 0) - (Number(a.review_count) || 0) }
const money = n => `${n.toLocaleString('ko-KR')}원`
const image = p => p?.year_end_gift?.main_image || p?.listing_image || p?.main_image

export function ProductYearEndGift() {
  const [group, setGroup] = useState(1311)
  const [sort, setSort] = useState('newest')
  const [slide, setSlide] = useState(0)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const visible = products.filter(p => p.category_ids.includes(group)).sort(sorts[sort])
  const move = delta => setSlide(i => (i + delta + featured.length) % featured.length)
  return <main className="year-end-gift">
    <section className="year-end-gift__hero">
      <div><h1>마음을 담아, 오래도록 기억될 선물</h1>
        <p>한 해의 고마움을 광주요의 그릇에 담아 전하세요.</p>
      </div>
    </section>
    <section className="year-end-gift__featured" aria-label="추천 상품">
      <h2>소중한 사람을 위한 추천 GIFT</h2>
      <p>일상을 아름답게 채워줄 선물을 특별한 가격으로 만나보세요.</p>
      {featured.length > 0 &&
        <div className="year-end-gift__slider">
          <button className="year-end-gift__prev" onClick={() => move(-1)} aria-label="이전 추천 상품">‹</button>
          <div
            className="year-end-gift__track"
            style={{ transform: `translateX(calc(${50 - slide * 100}% - ${50}%))` }}>
            {featured.map(p => {
              const discount = p.retail_price > price(p) && price(p) > 0 ? Math.round((1 - price(p) / p.retail_price) * 100) : 0; return <article key={p.id} className="year-end-gift__slide">
                <Link to={`/products/detail/${p.id}`}>
                  <img src={image(p)} alt={p.name} />
                </Link>
                <div>
                  <small>광주요가 제안하는 특별한 연말 선물</small>
                  <h3>{p.name}</h3><p>소중한 사람과 나누는 향긋한 순간</p>
                  <strong>{discount > 0 && <em>{discount}%</em>} {money(price(p))}</strong>
                  <Link to={`/products/detail/${p.id}`}>자세히 보기 →</Link>
                </div>
              </article>
            })}
          </div>
          <button className="year-end-gift__next" onClick={() =>
            move(1)} aria-label="다음 추천 상품">›</button>
        </div>}
    </section>
    <section className="year-end-gift__categories">
      <h2>취향에 맞는 연말 선물을 만나보세요</h2>
      <p>선물부터 시리즈별 혜택까지, 세 가지 특별한 제안</p>
      <div role="group" aria-label="연말 선물 카테고리">{groups.map(g =>
        <button
          key={g.id}
          aria-pressed={group === g.id}
          onClick={() => setGroup(g.id)}>
          <img src={image(products.find(p =>
            p.category_ids.includes(g.id)))} alt="" /><span>{g.name}
          </span>
          <strong>최대 {g.discount}%</strong>
        </button>
      )}
      </div>
    </section>
    <section className="product-list year-end-gift__products">
      <ProductGiftSort sort={sort} count={visible.length} onSort={setSort} supportsReviewSort />
      {visible.length ? <ul className="product-catalog-grid">{visible.map(p => <ProductCatalogCard key={p.id} product={p.year_end_gift ? { ...p, listing_image: p.year_end_gift.main_image, hover_image: p.year_end_gift.hover_image } : p} />)}</ul> : <p className="product-list-empty">등록된 상품이 없습니다.</p>}
    </section>
  </main>
}
