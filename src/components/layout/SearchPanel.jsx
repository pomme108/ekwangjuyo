import { useEffect, useRef, useState } from 'react'
import { products, money } from '../../pages/account/sampleData'
import { Action, ProductPhoto } from '../../pages/account/ui'

const suggestions = ['소리잔', '청자', '담 시리즈', '선물세트']

export function SearchPanel({ open, onClose, english }) {
  const dialog = useRef(null)
  const field = useRef(null)
  const [keyword, setKeyword] = useState('')
  const [query, setQuery] = useState('')
  const [recent, setRecent] = useState([])

  useEffect(() => {
    const element = dialog.current
    if (open) {
      if (!element.open) element.showModal()
      field.current.focus()
    } else if (element.open) {
      element.close()
    }
  }, [open])

  const found = query ? products.filter(product => (product.name + ' ' + product.option).toLowerCase().includes(query.toLowerCase())) : []

  function search(value) {
    const term = value.trim()
    setKeyword(value)
    setQuery(term)
    if (term) setRecent(previous => [term, ...previous.filter(item => item !== term)].slice(0, 5))
  }

  return <dialog className="site-search" ref={dialog} aria-labelledby="site-search-title"
    onKeyDown={event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }}
    onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="site-search__panel">
      <div className="site-search__inner">
        <div className="site-search__heading"><h2 id="site-search-title">{english ? 'Search' : '전체 검색'}</h2>
          <Action className="site-search__close" aria-label={english ? 'Close search' : '검색 닫기'} onClick={onClose}><span aria-hidden="true">×</span><span>{english ? 'Close' : '닫기'}</span></Action>
        </div>
        <form onSubmit={event => { event.preventDefault(); search(keyword) }}>
          <input ref={field} type="search" value={keyword} onChange={event => setKeyword(event.target.value)}
            aria-label={english ? 'Search products' : '검색어'} placeholder={english ? 'Search products, series or collections' : '제품명, 시리즈, 컬렉션을 검색해 보세요'} maxLength={80} />
          <button type="submit" aria-label={english ? 'Submit search' : '검색'}><img src="/images/header-footer/search.svg" alt="" /></button>
        </form>
        {query && <section aria-live="polite"><h3>{english ? 'Sample results' : '예시 상품 검색 결과'}</h3>
          {found.length ? <ul className="site-search__results">{found.map(product =>
            <li key={product.id}><ProductPhoto product={product} /><span>{product.name}</span><strong>{money(product.price)}</strong></li>
          )}</ul> : <p>{english ? 'No results.' : '검색 결과가 없습니다.'}</p>}
        </section>}
        <section><h3>{english ? 'Recent searches' : '최근 검색어'}</h3>
          {recent.length ? <div className="site-search__tags">{recent.map(term => <Action key={term} onClick={() => search(term)}>{term}</Action>)}</div>
            : <p>{english ? 'No recent searches.' : '최근 검색어가 없습니다.'}</p>}
        </section>
        <section><h3>{english ? 'Suggested searches' : '추천 검색어'}</h3>
          <div className="site-search__tags">{suggestions.map(term => <Action key={term} onClick={() => search(term)}>{term}</Action>)}</div>
        </section>
      </div>
    </div>
  </dialog>
}
