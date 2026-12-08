import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './scss/search-panel.scss'

const suggestions = ['소리잔', '세트', '홈세트', '4인세트', '접시', '선물', '보자기 포장']

const icon = name => <img src={`/images/header-footer/${name}.svg`} alt="" />

export function SearchPanel({ open, onClose, english }) {
  const field = useRef(null)
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [recent, setRecent] = useState([])
  const searchLabel = english ? 'Search' : '검색'
  const closeLabel = english ? 'Close search' : '검색 닫기'

  useEffect(() => {
    if (open) field.current?.focus({ preventScroll: true })
  }, [open])

  function search(value) {
    const term = value.trim()
    if (!term) return

    setKeyword('')
    setRecent(previous => [term, ...previous.filter(item => item !== term)].slice(0, 5))
    onClose()
    navigate({ pathname: '/search', search: new URLSearchParams({ q: term }).toString() })
  }

  if (!open) return null

  return (
    <section id="site-search-panel" className="site-search-dropdown" aria-label={english ? 'Search' : '전체 검색'}>
      <div className="site-search__panel">
        <div className="site-search__inner">
          <div className="site-search__bar">
            <form id="site-search-form" role="search" onSubmit={event => { event.preventDefault(); search(keyword) }}>
              <input ref={field} type="search" value={keyword} onChange={event => setKeyword(event.target.value)}
                aria-label={english ? 'Search products' : '검색어'} placeholder={english ? 'What are you looking for?' : '무엇을 찾아드릴까요?'} maxLength={80} />
              <button className="site-search__form-submit" type="submit" aria-label={searchLabel}>{icon('search')}</button>
            </form>
            <ul className="site-search__tags" aria-label={english ? 'Suggested searches' : '추천 검색어'}>
              {suggestions.map(term => <li key={term}><button type="button" onClick={() => search(term)}>{term}</button></li>)}
            </ul>
            <button className="site-search__close" type="button" onClick={onClose} aria-label={closeLabel}>
              <span aria-hidden="true" />
            </button>
          </div>

          {recent.length > 0 && (
            <section className="site-search__history" aria-label={english ? 'Recent searches' : '최근 검색어'}>
              <h2>{english ? 'Recent searches' : '최근 검색어'}</h2>
              <ul className="site-search__recent">
                {recent.map(term => (
                  <li key={term}>
                    <button type="button" onClick={() => search(term)}>{term}</button>
                    <button className="site-search__recent-remove" type="button"
                      aria-label={english ? `Remove recent search: ${term}` : `최근 검색어 삭제: ${term}`}
                      onClick={() => {
                        setRecent(previous => previous.filter(item => item !== term))
                        field.current.focus({ preventScroll: true })
                      }}><span aria-hidden="true">×</span></button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

      </div>
    </section>
  )
}
