import { useState, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAccount } from '../account/AccountContext'
import { money } from '../../service/sampleData'
import { findProducts } from '../../service/productSearch'
import catalog from '../../json/gwangjuyo-products.json'
import reviewData from '../community/review-data.json'
import { localSearchImages } from './search-images'
import './search-results.scss'

import clearIcon from './search-clear.png'
import searchIcon from './search-submit.png'

const getPageSize = () => window.matchMedia('(max-width: 767px)').matches ? 10 : window.matchMedia('(max-width: 1200px)').matches ? 15 : 20
const catalogById = new Map(catalog.products.map(p => [String(p.id), p]))
const reviews = new Map(reviewData.products.map(p => [String(p.productId), p.reviewCount]))
const popular = ['소리잔', '세트', '홈세트', '4인세트', '접시', '선물', '보자기 포장']
const sorts = [['newest','신상품순'],['name','상품명순'],['lowest','낮은 가격순'],['highest','높은 가격순'],['reviews','리뷰순']]

function ResultCard({ product }) {
  const [image, setImage] = useState(localSearchImages[product.id] ?? product.image)

  const raw = catalogById.get(String(product.id))
  const original = Number(raw?.retail_price) > product.price ? Number(raw.retail_price) : 0
  const colors = raw?.options?.find(o => /색상|컬러|color/i.test(o.name ?? o.label ?? ''))?.values?.length ?? 0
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
        {original > 0 && <del>{money(original)}</del>}
        {product.price > 0 && <div className="catalog-search__price">{original > 0 && <b>{Math.round((1-product.price/original)*100)}%</b>}<strong>{money(product.price)}</strong></div>}
        {colors > 1 && <small>+{colors}Colors</small>}
      </a>
    </li>
  )
}

function Results({ query, english }) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(getPageSize)
  const toolbarRef = useRef(null)
  useEffect(() => {
    const resize = () => setPageSize(getPageSize())
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  const [sort, setSort] = useState('newest')
  const products = [...findProducts(query)]
  const comparators = {newest:(a,b)=>Number(b.id)-Number(a.id), name:(a,b)=>a.name.localeCompare(b.name,'ko'), lowest:(a,b)=>a.price-b.price, highest:(a,b)=>b.price-a.price, reviews:(a,b)=>(reviews.get(String(b.id))??0)-(reviews.get(String(a.id))??0)}
  products.sort(comparators[sort])
  const pageCount = Math.ceil(products.length / pageSize)
  const currentPage = Math.min(page, Math.max(1, pageCount))
  const visibleProducts = products.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const firstPage = Math.floor((currentPage - 1) / 5) * 5 + 1
  function goToPage(next) {
    setPage(next)
    toolbarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  if (!products.length) return <p>{english ? 'No matching products.' : '검색 결과가 없습니다.'}</p>
  return (
    <>
      <div className="catalog-search__toolbar" ref={toolbarRef}><div className="catalog-search__sort">{sorts.map(([id,label])=><button key={id} type="button" aria-pressed={sort===id} onClick={()=>{setSort(id);setPage(1)}}>{label}</button>)}</div><p className="catalog-search__count" role="status"><b>{products.length}</b> Items</p></div>
      <ul className="catalog-search__grid">
        {visibleProducts.map(product => <ResultCard key={product.id} product={product} />)}
      </ul>
      {pageCount > 1 && (
        <nav className="catalog-search__pagination" aria-label={english ? 'Result pages' : '검색 결과 페이지'}>
          <button type="button" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)} aria-label="이전 페이지">‹</button>
          {Array.from({ length: Math.min(5, pageCount - firstPage + 1) }, (_, i) => firstPage + i).map(n => (
            <button key={n} type="button" aria-current={currentPage === n ? 'page' : undefined} onClick={() => goToPage(n)}>{n}</button>
          ))}
          <button type="button" disabled={currentPage === pageCount} onClick={() => goToPage(currentPage + 1)} aria-label="다음 페이지">›</button>
        </nav>
      )}
    </>
  )
}

export default function SearchResults() {
  const { language } = useAccount()
  const english = language === 'en'
  const [params, setParams] = useSearchParams()
  const query = (params.get('q') ?? '').trim().slice(0, 80)
  const [keyword, setKeyword] = useState(query)

  function search(event) {
    event.preventDefault()
    const term = keyword.trim()
    if (!term) return
    setParams({ q: term })
    setKeyword(term)
  }

  return (
    <main className="catalog-search" aria-labelledby="catalog-search-title">
      <div className="catalog-search__intro">
        <h1 id="catalog-search-title">{english ? 'Product search' : '상품검색'}</h1>
        <form className="catalog-search__form" role="search" onSubmit={search}>
          <input type="search" aria-label={english ? 'Search products' : '검색어'} value={keyword}
            onChange={e => setKeyword(e.target.value)} maxLength={80}
            placeholder={english ? 'Search by product name' : '찾으시는 상품을 검색해 보세요'} />
          <button type="button" className="catalog-search__clear" aria-label="검색어 지우기" onClick={()=>setKeyword('')}><img src={clearIcon} alt="" /></button>
          <button type="submit" aria-label={english ? 'Submit search' : '검색'}>
            <img src={searchIcon} alt="" />
          </button>
        </form>
        <nav className="catalog-search__related" aria-label="인기검색어"><span>인기검색어</span><div>{popular.map(term=><Link key={term} to={{search:new URLSearchParams({q:term}).toString()}} onClick={()=>setKeyword(term)}>#{term}</Link>)}</div></nav>
      </div>

      {query && (
        <section aria-labelledby="catalog-search-query">
          <h2 className="catalog-search__sr" id="catalog-search-query">{english ? `Results for “${query}”` : `‘${query}’ 검색 결과`}</h2>
          <Results key={query} query={query} english={english} />
        </section>
      )}
    </main>
  )
}
