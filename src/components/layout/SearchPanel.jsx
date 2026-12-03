import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAccount } from '../../pages/account/AccountContext'
import './scss/search-panel.scss'

const suggestions = ['소리잔', '세트', '홈세트', '4인세트', '접시', '선물', '보자기 포장']

const icon = name => <img src={`/images/header-footer/${name}.svg`} alt="" />

export function SearchPanel({ open, onClose, english, navigation }) {
  const dialog = useRef(null)
  const panel = useRef(null)
  const field = useRef(null)
  const navigate = useNavigate()
  const { user, cart, setLanguage } = useAccount()
  const [keyword, setKeyword] = useState('')
  const [recent, setRecent] = useState([])
  const searchLabel = english ? 'Search' : '검색'
  const closeLabel = english ? 'Close search' : '검색 닫기'
  const account = user ? '/mypage' : '/login'

  useEffect(() => {
    const element = dialog.current
    if (open) {
      if (!element.open) element.showModal()
      panel.current.focus({ preventScroll: true })
    } else if (element.open) {
      element.close()
    }
  }, [open])

  function search(value) {
    const term = value.trim()
    if (!term) return

    setKeyword('')
    setRecent(previous => [term, ...previous.filter(item => item !== term)].slice(0, 5))
    onClose()
    navigate({ pathname: '/search', search: new URLSearchParams({ q: term }).toString() })
  }

  const languageButton = (
    <button type="button" className="site-search__language" onClick={() => setLanguage(english ? 'ko' : 'en')}
      aria-label={english ? 'Switch to Korean' : '영어로 전환'}>{english ? 'EN' : 'KR'}</button>
  )
  const accountLink = (
    <Link to={account} onClick={onClose} aria-label={english ? 'Account' : '계정'}>{icon('account')}</Link>
  )

  return (
    <dialog className="site-search" ref={dialog} aria-label={english ? 'Search' : '전체 검색'}
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className="site-search__panel" ref={panel} tabIndex={-1}>
        <div className="site-search__top">
          <nav className="site-search__nav" aria-label={english ? 'Main menu' : '주 메뉴'}>
            {navigation.map(({ path, label }) => <Link to={path} key={path} onClick={onClose}>{label}</Link>)}
          </nav>
          <Link className="site-search__logo" to="/" onClick={onClose} aria-label={english ? 'KWANGJUYO home' : '광주요 홈'}>
            <img src="/images/header-footer/logo.png" alt="" />
          </Link>
          <div className="site-search__tools">
            <div className="site-search__desktop-tools">{languageButton}{accountLink}</div>
            <button className="site-search__mobile-submit" type="submit" form="site-search-form" aria-label={searchLabel}>{icon('search')}</button>
            <Link className="site-search__wish" to="/wishlist" onClick={onClose} aria-label={english ? 'Wishlist' : '찜한 상품'}>{icon('wishlist')}</Link>
            <Link className="site-search__cart" to="/cart" onClick={onClose} aria-label={english ? 'Cart' : '장바구니'}>
              {icon('cart')}
              {Object.keys(cart).length > 0 && <span aria-hidden="true" />}
            </Link>
          </div>
        </div>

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

        <div className="site-search__mobile-tools">{accountLink}{languageButton}</div>
      </div>
    </dialog>
  )
}
