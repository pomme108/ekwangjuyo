import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'

import './scss/header-footer.scss'
import { useAccount } from '../../pages/account/AccountContext'
import { SearchPanel } from './SearchPanel'

// 메인 메뉴 + 하위 메뉴
// - groups: 제목 + 메뉴 묶음이 있는 경우 (제품)
// - children: 단순 한 줄 목록인 경우
const mainMenu = [
  {
    id: 1, menu: '제품', path: '/products', class: 'products',
    image: '/images/header-footer/bowlset.jpg',
    groups: [
      {
        id: 101, title: '전체상품', path: '/products',
        items: [
          { id: 1011, name: '그릇세트', path: '/products/bowl-set' },
          { id: 1012, name: '잔 시리즈', path: '/products/cup-series' },
          { id: 1013, name: '공기대접 세트', path: '/products/rice-bowl-set' },
          { id: 1014, name: '볼', path: '/products/bowl' },
          { id: 1015, name: '종지', path: '/products/small-dish' },
          { id: 1016, name: '찬기', path: '/products/side-dish' },
          { id: 1017, name: '접시', path: '/products/plate' },
          { id: 1018, name: '잔/머그', path: '/products/cup-mug' },
          { id: 1019, name: '다기/주기', path: '/products/tea-liquor' },
          { id: 1020, name: '수저받침', path: '/products/rest' },
          { id: 1021, name: '원호', path: '/products/wonho' },
          { id: 1022, name: '기타/오브제', path: '/products/object' },
          { id: 1023, name: '커트러리', path: '/products/cutlery' },
        ],
      },
      {
        id: 102, title: '컬렉션별', path: '/products/collection',
        items: [], // Figma 보고 추가
      },
      {
        id: 103, title: '선물 추천', path: '/products/gift',
        items: [], // Figma 보고 추가
      },
    ],
  },
  {
    id: 2, menu: '브랜드', path: '/brand', class: 'brand',
    children: [
      { id: 21, name: '브랜드 소개', path: '/brand/about' },
      { id: 22, name: '저널', path: '/brand/about' },
      { id: 23, name: '뉴스', path: '/brand/news' },
      { id: 24, name: '브랜드 소개', path: '/brand/location' },
    ],
  },
  {
    id: 3, menu: '커뮤니티', path: '/community', class: 'community',
    children: [
      { id: 31, name: '공지사항', path: '/community/notice' },
      { id: 32, name: 'FAQ', path: '/community/faq' },
      { id: 33, name: '문의하기', path: '/community/contact' },
      { id: 34, name: '상품리뷰', path: '/community/review' },
      { id: 35, name: '프로모션', path: '/community/promotion' },
    ],
  },
  {
    id: 4, menu: '파트너십', path: '/partnership', class: 'partnership',
    children: [
      { id: 41, name: '다이닝 솔루션', path: '/partnership/dining' },
      { id: 42, name: '협업 문의', path: '/partnership/contact' },
    ],
  },
]

const englishMenu = ['Products', 'About', 'Community', 'Partnership']

export const Header = () => {
  const [active, setActive] = useState(null)
  const [utility, setUtility] = useState(null)
  const { pathname, key, state } = useLocation()
  const { user, language, setLanguage, cart, logout } = useAccount()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState(false)
  const header = useRef(null)
  const isOverlay = pathname === '/'
  const english = language === 'en'
  const activeMenu = mainMenu.find(menu => menu.id === active)

  useEffect(() => {
    setActive(null)
    setUtility(state?.openSearch ? 'search' : null)
  }, [key, state])

  useEffect(() => {
    if (!utility || utility === 'search') return
    function outside(event) {
      if (!header.current.contains(event.target)) setUtility(null)
    }
    function escape(event) {
      if (event.key !== 'Escape') return
      header.current.querySelector(`[data-utility-trigger="${utility}"]`)?.focus()
      setUtility(null)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [utility])

  function toggle(name) {
    setActive(null)
    setUtility(current => current === name ? null : name)
  }

  function hoverUtility(event, name) {
    if (event.pointerType !== 'mouse') return
    setActive(null)
    setUtility(name)
  }

  function leaveUtility(event, name) {
    if (event.pointerType !== 'mouse') return
    setUtility(current => current === name ? null : current)
  }

  function selectLanguage(value) {
    setLanguage(value)
    header.current.querySelector('[data-utility-trigger="lang"]')?.focus()
    setUtility(null)
  }

  async function signOut() {
    setLogoutError(false)
    try {
      await logout()
      setUtility(null)
      navigate('/login', { replace: true })
    } catch {
      setLogoutError(true)
    }
  }

  const accountLabel = english ? 'My account' : '마이페이지'
  const loginLabel = english ? 'Log in / Sign up' : '로그인/회원가입'
  const logoutLabel = english ? 'Log out' : '로그아웃'
  const accountLink = user
    ? <Link to="/mypage">{accountLabel}</Link>
    : <span className="site-header__account-disabled" aria-disabled="true">{accountLabel}</span>
  const logoutButton = user && <button type="button" className="site-header__logout" onClick={signOut}>{logoutLabel}</button>

  function closeSearch() {
    setUtility(null)
  }

  return (
    <header ref={header} className={`site-header${isOverlay ? ' site-header--overlay' : ''}`}
      data-utility={utility ?? undefined} onMouseLeave={() => setActive(null)}>
      <div className="site-header__inner">
        <button type="button" className="site-header__mobile-menu" aria-label={english ? 'Menu' : '메뉴'}
          data-utility-trigger="mobile" aria-expanded={utility === 'mobile'} onClick={() => toggle('mobile')}>
          <span aria-hidden="true">☰</span>
        </button>
        <nav className="site-header__nav" aria-label={english ? 'Main navigation' : '주 메뉴'}>
          {mainMenu.map(({ id, menu, path }, index) => (
            <NavLink key={id} to={path} data-active={active === id ? 'true' : undefined}
              onMouseEnter={() => { if (!utility) setActive(id) }} onFocus={() => { if (!utility) setActive(id) }}>
              {english ? englishMenu[index] : menu}
            </NavLink>
          ))}
        </nav>

        <Link className={`site-header__logo${isOverlay ? ' site-header__logo--home' : ''}`} to="/" aria-label={english ? 'KWANGJUYO home' : '광주요 홈'}>
          <img src="/images/header-footer/logo.png" alt={english ? 'KWANGJUYO' : '광주요'} />
        </Link>

        <div className="site-header__utilities">
          <div className="site-header__lang" onPointerEnter={event => hoverUtility(event, 'lang')}
            onPointerLeave={event => leaveUtility(event, 'lang')}>
            <button type="button" aria-label={english ? 'Language: English' : '언어 선택: 한국어'}
              data-utility-trigger="lang" aria-expanded={utility === 'lang'} onClick={event => event.detail && event.nativeEvent.pointerType === 'mouse' ? hoverUtility(event.nativeEvent, 'lang') : toggle('lang')}>{english ? 'EN' : 'KR'}</button>
            {utility === 'lang' && <div className="site-header__utility-popup site-header__language-panel">
              {[['ko', '한국어', 'KR'], ['en', 'English', 'EN']].map(([value, name, code]) =>
                <button key={value} type="button" aria-pressed={language === value} onClick={() => selectLanguage(value)}>
                  <span lang={value}>{name}</span><span>{code}</span><span aria-hidden="true">{language === value ? '✓' : ''}</span>
                </button>)}
            </div>}
          </div>
          <nav className="site-header__shortcuts" aria-label={english ? 'Shortcuts' : '사용자 메뉴'}>
            <div className="site-header__account" onPointerEnter={event => hoverUtility(event, 'account')}
            onPointerLeave={event => leaveUtility(event, 'account')}>
              <button type="button" data-utility-trigger="account" aria-expanded={utility === 'account'}
                aria-label={english ? 'Account' : '계정'} onClick={event => event.detail && event.nativeEvent.pointerType === 'mouse' ? hoverUtility(event.nativeEvent, 'account') : toggle('account')}>
                <img src="/images/header-footer/account.svg" alt="" className="site-header__account-icon" />
              </button>
              {utility === 'account' && <ul className="site-header__utility-popup site-header__account-menu">
                {!user && <li><Link to="/login">{loginLabel}</Link></li>}
                <li>{accountLink}</li>
                {logoutButton && <li>{logoutButton}</li>}
              </ul>}
            </div>
            <button type="button" aria-label={english ? 'Search' : '검색'} aria-haspopup="dialog" data-utility-trigger="search"
              onClick={() => toggle('search')}><img src="/images/header-footer/search.svg" alt="" /></button>
            {user && <Link className="site-header__wish" to="/wishlist" aria-label={english ? 'Wishlist' : '찜하기'}>
              <img src="/images/header-footer/wishlist.svg" alt="" />
            </Link>}
            <Link className="site-header__cart" to="/cart" aria-label={english ? 'Cart' : '장바구니'}>
              <img src="/images/header-footer/cart.svg" alt="" />
              {Object.keys(cart).length > 0 && <span aria-hidden="true" />}
            </Link>
          </nav>
        </div>
      </div>

      {utility === 'mobile' && <nav className="site-header__mobile-panel" aria-label={english ? 'Menu' : '메뉴'}>
        {mainMenu.map(({ id, menu, path }, index) => <Link key={id} to={path}>{english ? englishMenu[index] : menu}</Link>)}
        {!user && <Link to="/login">{loginLabel}</Link>}
        {accountLink}
        {logoutButton}
        {user && <Link to="/wishlist">{english ? 'Wishlist' : '찜한 상품'}</Link>}
        <button type="button" onClick={() => toggle('lang')}>{english ? 'Language · EN' : '언어 선택 · KR'}</button>
      </nav>}

      {logoutError && <p className="site-header__logout-error" role="alert">
        {english ? 'Could not log out. Try again.' : '로그아웃하지 못했습니다. 다시 시도해 주세요.'}
      </p>}
      <SearchPanel open={utility === 'search'} onClose={closeSearch} english={english} />

      {/* 메인 메뉴 하위 메뉴 */}
      {activeMenu && (
        <div className={`site-header__sub site-header__sub--${activeMenu.class}`}>
          {activeMenu.groups ? (
            <div className="site-header__groups">
              {activeMenu.groups.map(({ id, title, path, items }) => (
                <section key={id} className="site-header__group">
                  <p className="site-header__group-title">
                    <Link to={path}>{title}</Link>
                  </p>
                  <ul className="site-header__group-list">
                    {items.map(({ id, name, path }) => (
                      <li key={id}>
                        <Link to={path}>{name}</Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <ul className="site-header__sub-list">
              {activeMenu.children.map(({ id, name, path }) => (
                <li key={id}>
                  <Link to={path}>{name}</Link>
                </li>
              ))}
            </ul>
          )}

          {activeMenu.image && (
            <img className="site-header__sub-image" src={activeMenu.image} alt="" />
          )}
        </div>
      )}
    </header>
  )
}