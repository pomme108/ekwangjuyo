import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAccount } from '../account/AccountContext'
import { money } from '../../service/sampleData'
import { findProducts } from '../../service/productSearch'
import { localSearchImages } from './search-images'
import './search-results.scss'

const batchSize = 12
const soundCupSearches = ['미각 소리잔', '월백 소리잔', '담 시리즈 소리잔', '귀얄 소리잔']

function ResultCard({ product }) {
  const [image, setImage] = useState(localSearchImages[product.id] ?? product.image)

  return (
    <li>
      <a className="catalog-search__card" href={product.url}>
        <div className="catalog-search__photo">
          {image && (
            <img
              src={image}
              alt=""
              loading="lazy"
              decoding="async"
              onError={() => setImage(image === product.image ? null : product.image)}
            />
          )}
        </div>
        <span>{product.name}</span>
        {product.price > 0 && <strong>{money(product.price)}</strong>}
      </a>
    </li>
  )
}

function Results({ query, english, showAll }) {
  const [limit, setLimit] = useState(batchSize)
  const products = findProducts(query)
  const visibleProducts = showAll ? products : products.slice(0, limit)
  if (!products.length) return <p>{english ? 'No matching products.' : '검색 결과가 없습니다.'}</p>
  return (
    <>
      <p className="catalog-search__count" role="status">
        {english ? `${products.length} products` : `상품 ${products.length}개`}
      </p>
      <ul className="catalog-search__grid">
        {visibleProducts.map(product => <ResultCard key={product.id} product={product} />)}
      </ul>
      {!showAll && limit < products.length && (
        <button className="catalog-search__more" type="button" onClick={() => setLimit(n => n + batchSize)}>
          {english ? 'Show more products' : '상품 더 보기'}
        </button>
      )}
    </>
  )
}

export default function SearchResults() {
  const { language } = useAccount()
  const english = language === 'en'
  const [params, setParams] = useSearchParams()
  const query = (params.get('q') ?? '').trim().slice(0, 80)
  const [keyword, setKeyword] = useState('')
  const isSoundCupSearch = query.replace(/\s/g, '') === '소리잔'
  const related = isSoundCupSearch ? soundCupSearches : []

  function search(event) {
    event.preventDefault()
    const term = keyword.trim()
    if (!term) return
    setParams({ q: term })
    setKeyword('')
  }

  return (
    <main className="catalog-search" aria-labelledby="catalog-search-title">
      <div className="catalog-search__intro">
        <h1 id="catalog-search-title">{english ? 'Product search' : '상품 검색'}</h1>
        <form className="catalog-search__form" role="search" onSubmit={search}>
          <input type="search" aria-label={english ? 'Search products' : '검색어'} value={keyword}
            onChange={e => setKeyword(e.target.value)} maxLength={80}
            placeholder={english ? 'Search by product name' : '찾으시는 상품을 검색해 보세요'} />
          <button type="submit" aria-label={english ? 'Submit search' : '검색'}>
            <img src="/images/header-footer/search.svg" alt="" />
          </button>
        </form>
      </div>

      {query && (
        <section aria-labelledby="catalog-search-query">
          <h2 id="catalog-search-query">{english ? `Results for “${query}”` : `‘${query}’ 검색 결과`}</h2>
          {related.length > 0 && (
            <nav className="catalog-search__related" aria-label={english ? 'Related searches' : '연관 검색어'}>
              <span>{english ? 'Related searches' : '연관 검색어'}</span>
              {related.map(term => (
                <Link key={term} to={{ search: new URLSearchParams({ q: term }).toString() }}>{term}</Link>
              ))}
            </nav>
          )}
          <Results key={query} query={query} english={english} showAll={isSoundCupSearch} />
        </section>
      )}
    </main>
  )
}
