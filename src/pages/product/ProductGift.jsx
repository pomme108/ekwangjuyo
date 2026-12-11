import './scss/product-gift-filter.scss'
import { Link } from 'react-router-dom'
import './scss/product-gift-banner.scss'
import { useProductWidth, ProductPagination } from './ProductPagination'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductIntro } from './ProductIntro'
import { ProductNav } from './ProductNav'
import { ProductGiftCard, ProductGiftSort } from './ProductGiftCard'
import { giftProducts } from './product-catalog-data'
import './scss/product-gift.scss'

const purposeOptions = [
  '전체',
  ...new Set(giftProducts.flatMap(item => item.purposes ?? [])),
]

const sortProducts = {
  newest: () => 0,
  name: (first, second) => first.name.localeCompare(second.name, 'ko'),
  lowest: (first, second) => first.price - second.price,
  highest: (first, second) => second.price - first.price,
}


export const ProductGift = () => {
  const [price, setPrice] = useState(0)
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedPurpose = searchParams.get('purpose')
  const purpose = purposeOptions.includes(requestedPurpose) ? requestedPurpose : '전체'

  const setPurpose = value => {
    const next = new URLSearchParams(searchParams)
    if (value === '전체') next.delete('purpose')
    else next.set('purpose', value)
    setSearchParams(next)
  }
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const width = useProductWidth()

  const visibleProducts = giftProducts
    .filter(item => !price || item.priceGroups?.includes(price))
    .filter(item => purpose === '전체' || item.purposes?.includes(purpose))
    .sort(sortProducts[sort])


  const pageSize = width <= 1024 ? 12 : Math.max(1, visibleProducts.length)
  const pageCount = Math.max(1, Math.ceil(visibleProducts.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  return (
    <main className="product product-gift">
      <ProductIntro breadcrumb="선물세트">
        <ProductGiftBanner />
      </ProductIntro>

      <ProductNav />

      <section className="product-gift__section" aria-labelledby="gift-heading">
        <div className="product-gift__heading">
          <h1 id="gift-heading">선물세트</h1>
          <p>전통의 깊이부터 현대의 감각까지, 광주요가 담아낸 아름다움.</p>
        </div>

        <div id="gift-products">
          <ProductGiftFilter
            price={price}
            purpose={purpose}
            onPrice={v => { setPrice(v); setPage(1) }}
            onPurpose={v => { setPurpose(v); setPage(1) }}
          />

          <ProductGiftSort
            sort={sort}
            count={visibleProducts.length}
            onSort={v => { setSort(v); setPage(1) }}
          />

          {visibleProducts.length > 0 ? (
            <div className="product-gift__grid">
              {visibleProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(item => (
                <ProductGiftCard key={item.id} item={item} detailPath={`/products/detail/${item.id}`} />
              ))}
            </div>
          ) : (
            <p className="product-gift__empty">
              선택한 조건에 맞는 상품이 없어요.
            </p>
          )}
          <ProductPagination page={currentPage} count={pageCount} onPage={setPage} />
        </div>
      </section>
    </main>
  )
}

export const ProductGiftBanner = () => (
  <div className="product-gift-banner">
    <Link className="product-gift-banner__offers" to="/products/gift/year-end">
      <strong>연말 GIFT 추천</strong>

      <div className="product-gift-banner__offer">
        추천 GIFT 제품 <span>~24%</span>
      </div>
      <div className="product-gift-banner__offer">
        담 시리즈 <span>~20%</span>
      </div>
      <div className="product-gift-banner__offer">
        선 시리즈 <span>~25%</span>
      </div>
    </Link>

    <img
      className="product-gift-banner__snow"
      src="/images/product/gift/snow.svg"
      alt=""
    />

    <div className="product-gift-banner__boxes" aria-hidden="true">
      <img src="/images/product/gift/boxes.png" alt="" />

      {Array.from({ length: 18 }, (_, index) => (
        <span
          className="product-gift-banner__box-flake"
          key={index}
          style={{
            '--flake-left': `${5 + (index * 31) % 89}%`,
            '--flake-size': `${2 + index % 3}px`,
            '--flake-top': `${4 + (index * 23) % 91}%`,
            '--flake-duration': `${2.5 + (index % 3) * 0.5}s`,
            '--flake-delay': `${-index * 0.43}s`,
          }}
        />
      ))}
    </div>
  </div>
)



const priceOptions = ['전체', '1~5만원대', '5~10만원대', '10~20만원대', '20만원 이상']
const filterPurposeOptions = ['전체', '결혼', '집들이', '선물', '명절']

export const ProductGiftFilter = ({ price, purpose, onPrice, onPurpose }) => (
  <div className="product-gift-filter">
    <div className="product-gift-filter__row" role="group" aria-label="가격대">
      <strong>가격대</strong>
      <div className="product-gift-filter__track">{priceOptions.map((label, index) => (
        <button key={label} type="button" aria-pressed={price === index} onClick={() => onPrice(index)}>{label}</button>
      ))}</div>
    </div>
    <div className="product-gift-filter__row" role="group" aria-label="선물 목적">
      <strong>선물 목적</strong>
      <div className="product-gift-filter__track">{filterPurposeOptions.map(label => (
        <button key={label} type="button" aria-pressed={purpose === label} onClick={() => onPurpose(label)}>{label}</button>
      ))}</div>
    </div>
  </div>
)
