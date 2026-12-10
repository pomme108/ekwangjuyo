
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useMatch, useNavigate } from 'react-router-dom'

import './scss/header-footer.scss'
import { useAccount } from '../../pages/account/AccountContext'
import { SearchPanel } from './SearchPanel'

// 메인 메뉴 + 하위 메뉴
// - groups: 제목 + 메뉴 묶음이 있는 경우 (제품)
// - children: 단순 한 줄 목록인 경우
const mainMenu = [
  {
    id: 1,
    menu: '제품',
    path: '/products',
    class: 'products',
    image: '/images/header-footer/bowlset.jpg',
    groups: [
      {
        id: 101,
        title: '전체상품',
        path: '/products',
        items: [
          {
            id: 1011,
            name: '그릇세트',
            path: '/products/dinnerware-set',
            image: '/images/header-footer/bowlset.jpg'
          },
          {
            id: 1012,
            name: '잔 시리즈',
            path: '/products/cup-series',
            image: '/images/header-footer/menu-cup-series.png'
          },
          {
            id: 1013,
            name: '공기대접 세트',
            path: '/products/rice-soup-bowl-set',
            image: '/images/header-footer/menu-rice-bowl-set.png'
          },
          {
            id: 1014,
            name: '볼',
            path: '/products/bowl',
            image: '/images/header-footer/menu-bowl.png'
          },
          {
            id: 1015,
            name: '종지',
            path: '/products/sauce-dish',
            image: '/images/header-footer/menu-small-dish.png'
          },
          {
            id: 1016,
            name: '찬기',
            path: '/products/side-dish',
            image: '/images/header-footer/menu-side-dish.png'
          },
          {
            id: 1017,
            name: '접시',
            path: '/products/plate',
            image: '/images/header-footer/menu-plate.png'
          },
          {
            id: 1018,
            name: '잔/머그',
            path: '/products/cup',
            image: '/images/header-footer/menu-cup-mug.png'
          },
          {
            id: 1019,
            name: '다기/주기',
            path: '/products/tea-set',
            image: '/images/header-footer/menu-tea-liquor.png'
          },
          {
            id: 1020,
            name: '수저받침',
            path: '/products/spoon-rest',
            image: '/images/header-footer/menu-rest.png'
          },
          {
            id: 1021,
            name: '원호',
            path: '/products/wonho',
            image: '/images/header-footer/menu-wonho.png'
          },
          {
            id: 1022,
            name: '기타/오브제',
            path: '/products/objet',
            image: '/images/header-footer/menu-object.png'
          },
        ],
      },
      {
        id: 102,
        title: '컬렉션별',
        path: '/products/collection',
        items: [],
      },
      {
        id: 103,
        title: '선물 추천',
        path: '/products/gift',
        items: [],
      },
    ],
  },
  {
    id: 2,
    menu: '브랜드',
    path: '/brand',
    class: 'brand',
    children: [
      { id: 21, name: '브랜드 소개', tabletName: '브랜드 스토리', path: '/brand/about' },
      { id: 22, name: '저널', path: '/brand/journal' },
      { id: 23, name: '뉴스', path: '/brand/news' },
      { id: 24, name: '매장 안내', tabletName: '오시는 길', path: '/brand/store' },
    ],
  },
  {
    id: 3,
    menu: '커뮤니티',
    path: '/community',
    class: 'community',
    children: [
      { id: 31, name: '공지사항', path: '/community/notice' },
      { id: 32, name: 'FAQ', path: '/community/faq' },
      { id: 33, name: '문의하기', path: '/community/contact' },
      { id: 34, name: '상품리뷰', path: '/community/review' },
      { id: 35, name: '프로모션', path: '/community/promotion' },
    ],
  },
  {
    id: 4,
    menu: '파트너십',
    path: '/partnership',
    class: 'partnership',
    children: [
      { id: 41, name: '다이닝 솔루션', path: '/partnership/dining' },
      { id: 42, name: '협업 문의', path: '/partnership/contact' },
    ],
  },
]

const tabletHeader = '(744px <= width <= 1024px)'
const englishMenu = ['Products', 'About', 'Community', 'Partnership']

export const Header = () => {
  const [menu, setMenu] = useState({ id: null, open: false })
  const [previewImage, setPreviewImage] = useState(null)
  const [utility, setUtility] = useState(null)
  const [mobileSection, setMobileSection] = useState(0)
  const mobileMenu = mainMenu[mobileSection]
  const [logoutError, setLogoutError] = useState(false)
  const [isHomeScrolled, setIsHomeScrolled] = useState(false)

  const { pathname, key, state } = useLocation()
  const { user, language, setLanguage, cart, logout, guestLookup } = useAccount()
  // 비회원 배송조회 상태(이 탭에서 조회 완료): 마이페이지 대신 조회한 주문의 배송조회 화면으로
  const accountPath = user ? '/mypage' : guestLookup ? '/guest-order/view' : '/mypage'

  const navigate = useNavigate()
  const header = useRef(null)

  // 메인 페이지에서만 헤더를 영상 위에 겹침
  const isOverlay = pathname === '/'
  const isProductsPage = useMatch('/products') !== null
  const isSticky = /^\/(products|brand|community|partnership)(?:\/|$)/.test(pathname)
  const english = language === 'en'

  // 활성화된 메뉴 및 제품 미리보기 이미지
  const active = menu.open ? menu.id : null
  const activeMenu = mainMenu.find(item => item.id === menu.id)
  const subImage = previewImage ?? activeMenu?.image

  useEffect(() => {
    if (!isOverlay) return

    const updateScroll = () => setIsHomeScrolled(window.scrollY > 0)
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    return () => window.removeEventListener('scroll', updateScroll)
  }, [isOverlay])

  useLayoutEffect(() => {
    if (active === null) return

    const element = header.current
    const inner = element.querySelector('.site-header__inner')
    const productsLink = inner.querySelector('.site-header__nav a[href="/products"]')

    function alignSubmenu() {
      const left = productsLink.getBoundingClientRect().left - element.getBoundingClientRect().left
      element.style.setProperty('--submenu-left', left + 'px')
    }

    alignSubmenu()
    const observer = new ResizeObserver(alignSubmenu)
    observer.observe(inner)
    observer.observe(productsLink)

    return () => {
      observer.disconnect()
      element.style.removeProperty('--submenu-left')
    }
  }, [active, english])

  // 메뉴 열기 및 이미지 초기화
  function openMenu(id) {
    setMenu(current => id === null ? { ...current, open: false } : { id, open: true })
    if (id !== null) setPreviewImage(null)
  }

  // 페이지 이동 시 메뉴 초기화
  useEffect(() => {
    openMenu(null)
    setUtility(current => current === 'search' || state?.openSearch ? 'search' : null)
  }, [key, state])

  // 외부 클릭 및 ESC 키 처리
  useEffect(() => {
    if (!utility || utility === 'search') return

    function outside(event) {
      if (!header.current.contains(event.target)) {
        setUtility(null)
      }
    }

    function escape(event) {
      if (event.key !== 'Escape') return

      header.current
        .querySelector(`[data-utility-trigger="${utility}"]`)
        ?.focus()

      setUtility(null)
    }

    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)

    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [utility])

  // 사용자 메뉴 열기 및 닫기
  function toggle(name) {
    openMenu(null)
    setUtility(current => current === 'search' ? current : current === name ? null : name)
  }

  // 사용자 메뉴 마우스 진입
  function hoverUtility(event, name) {
    if (event.pointerType !== 'mouse') return

    openMenu(null)
    setUtility(current => current === 'search' ? current : name)
  }

  // 사용자 메뉴 마우스 이탈
  function leaveUtility(event, name) {
    if (event.pointerType !== 'mouse') return

    setUtility(current => current === name ? null : current)
  }

  // 언어 선택
  function selectLanguage(value) {
    setLanguage(value)

    header.current
      .querySelector('[data-utility-trigger="lang"]')
      ?.focus()

    setUtility(null)
  }

  // 로그아웃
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

  const accountLink = user || guestLookup
    ? <Link to={accountPath}>{accountLabel}</Link>
    : (
      <span
        className="site-header__account-disabled"
        aria-disabled="true"
      >
        {accountLabel}
      </span>
    )

  const logoutButton = user && (
    <button
      type="button"
      className="site-header__logout"
      onClick={signOut}
    >
      {logoutLabel}
    </button>
  )

  // 검색창 닫기
  function closeSearch() {
    setUtility(null)
    header.current?.querySelector('[data-utility-trigger="search"]')?.focus({ preventScroll: true })
  }

  return (
    <header
      ref={header}
      className={`site-header${isOverlay ? ' site-header--overlay' : ''}${isProductsPage ? ' site-header--products-page' : ''}${isSticky ? ' site-header--sticky' : ''}`}
      data-utility={utility ?? undefined}
      data-menu-open={menu.open || undefined}
      data-home-scrolled={(isOverlay && isHomeScrolled) || undefined}
      onMouseLeave={() => openMenu(null)}
    >
      <div className="site-header__inner">

        {/* 모바일 메뉴 버튼 */}
        <button
          type="button"
          className="site-header__mobile-menu"
          aria-label={utility === 'mobile' ? (english ? 'Close menu' : '메뉴 닫기') : (english ? 'Menu' : '메뉴')}
          aria-controls={utility === 'mobile' ? 'mobile-menu' : undefined}
          data-utility-trigger="mobile"
          aria-expanded={utility === 'mobile'}
          onClick={() => {
            setMobileSection(0)
            toggle('mobile')
          }}
        >
          <span aria-hidden="true" />
        </button>

        {/* 메인 메뉴 */}
        <nav
          className="site-header__nav"
          aria-label={english ? 'Main navigation' : '주 메뉴'}
        >
          {mainMenu.map(({ id, menu, path }, index) => (
            <NavLink
              key={id}
              to={path}
              data-active={active === id ? 'true' : undefined}
              onClick={event => {
                const isTouch = event.nativeEvent.pointerType === 'touch'
                  || (event.detail > 0 && window.matchMedia('(hover: none)').matches)
                if (isTouch && window.matchMedia(tabletHeader).matches) {
                  event.preventDefault()
                  openMenu(id)
                }
              }}
              onMouseEnter={() => {
                if (!utility) openMenu(id)
              }}
              onFocus={() => {
                if (!utility) openMenu(id)
              }}
            >
              {english ? englishMenu[index] : menu}
            </NavLink>
          ))}
        </nav>

        {/* 로고 */}
        <Link
          className={`site-header__logo${isOverlay ? ' site-header__logo--home' : ''}`}
          to="/"
          aria-label={english ? 'KWANGJUYO home' : '광주요 홈'}
        >
          <picture>
            <source media="(width > 1024px)" srcSet="/images/header-footer/logo-figma-desktop.png" />
            <img src="/images/header-footer/logo.png" alt={english ? 'KWANGJUYO' : '광주요'} />
          </picture>
        </Link>

        {/* 사용자 메뉴 */}
        <div className="site-header__utilities">

          {/* 언어 선택 */}
          <div
            className="site-header__lang"
            onPointerEnter={event => hoverUtility(event, 'lang')}
            onPointerLeave={event => leaveUtility(event, 'lang')}
          >
            <button
              type="button"
              aria-label={english ? 'Language: English' : '언어 선택: 한국어'}
              data-utility-trigger="lang"
              aria-expanded={utility === 'lang'}
              onClick={event =>
                event.detail && event.nativeEvent.pointerType === 'mouse'
                  ? hoverUtility(event.nativeEvent, 'lang')
                  : toggle('lang')
              }
            >
              {english ? 'EN' : 'KR'}
            </button>

            {utility === 'lang' && (
              <div className="site-header__language-panel">
                <button
                  type="button"
                  aria-label={english ? '한국어로 전환' : 'Switch to English'}
                  onClick={() => selectLanguage(english ? 'ko' : 'en')}
                >
                  {english ? 'KR' : 'EN'}
                </button>
              </div>
            )}
          </div>

          <nav
            className="site-header__shortcuts"
            aria-label={english ? 'Shortcuts' : '사용자 메뉴'}
          >

            {/* 계정 메뉴 */}
            <div
              className="site-header__account"
              onPointerEnter={event => { if (!window.matchMedia(tabletHeader).matches) hoverUtility(event, 'account') }}
              onPointerLeave={event => { if (!window.matchMedia(tabletHeader).matches) leaveUtility(event, 'account') }}
            >
              <Link to={user ? '/mypage' : guestLookup ? accountPath : '/login'} aria-label={user || guestLookup ? accountLabel : loginLabel}
                data-utility-trigger="account" aria-expanded={utility === 'account'}
                onClick={event => {
                  if (user && window.matchMedia(tabletHeader).matches) {
                    event.preventDefault()
                    toggle('account')
                  }
                }}>
                <img
                  src={user ? '/images/header-footer/account-signed-in.svg' : '/images/header-footer/account.svg'}
                  alt=""
                  className={user ? 'site-header__account-icon site-header__account-icon--signed-in' : 'site-header__account-icon'}
                />
              </Link>
              {utility === 'account' && (
                <div className="site-header__account-panel">
                  {user ? logoutButton : <Link to="/login">{loginLabel}</Link>}
                  <Link to={accountPath}>{accountLabel}</Link>
                </div>
              )}
            </div>

            {/* 검색 */}
            <button
              type="button"
              aria-label={english ? 'Search' : '검색'}
              aria-expanded={utility === 'search'}
              aria-controls={utility === 'search' ? 'site-search-panel' : undefined}
              data-utility-trigger="search"
              onClick={() => toggle('search')}
            >
              <img
                src="/images/header-footer/search.svg"
                alt=""
              />
            </button>

            {/* 찜 상품 */}
            <Link
                className="site-header__wish"
                to="/wishlist"
                aria-label={english ? 'Wishlist' : '찜하기'}
              >
                <img
                  src="/images/header-footer/wishlist.svg"
                  alt=""
                />
              </Link>

            {/* 장바구니 */}
            <Link
              className="site-header__cart"
              to="/cart"
              aria-label={english ? 'Cart' : '장바구니'}
            >
              <img
                src="/images/header-footer/cart.svg"
                alt=""
              />

              {/* 장바구니에 담긴 상품 종류 수 (비어 있으면 숨김) */}
              {Object.keys(cart).length > 0 && (
                <span className="site-header__cart-count" aria-hidden="true">
                  {Object.keys(cart).length > 99 ? '99+' : Object.keys(cart).length}
                </span>
              )}
            </Link>

          </nav>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      {utility === 'mobile' && (
        <nav id="mobile-menu" className="site-header__mobile-panel" aria-label={english ? 'Menu' : '메뉴'}>
          <div className="site-header__mobile-tabs" role="group" aria-label={english ? 'Sections' : '메뉴 카테고리'}>
            {mainMenu.map(({ id, menu }, index) => (
              <button key={id} type="button" aria-pressed={mobileSection === index} onClick={() => setMobileSection(index)}>
                {english ? englishMenu[index] : menu}
              </button>
            ))}
          </div>
          <div key={mobileSection} className="site-header__mobile-content">
            {mobileMenu.groups ? mobileMenu.groups.map(group => (
              <section key={group.id}>
                <Link className="site-header__mobile-group" to={group.path}>{group.title}</Link>
                {group.items.length > 0 && (
                  <div className="site-header__mobile-grid">
                    {group.items.map(item => (
                      <Link key={item.id} to={item.path}>
                        <img src={item.image} alt="" />
                        {item.name}
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            )) : mobileMenu.children.map(item => (
              <Link className="site-header__mobile-group" key={item.id} to={item.path}>{item.name}</Link>
            ))}
          </div>
          <div className="site-header__mobile-actions">
            <details>
              <summary aria-label={accountLabel}>
                <img src={user ? '/images/header-footer/account-signed-in.svg' : '/images/header-footer/account.svg'} alt="" />
              </summary>
              <div className="site-header__mobile-options">
                {user ? logoutButton : <Link to="/login">{loginLabel}</Link>}
                {accountLink}
                <Link to="/wishlist">{english ? 'Wishlist' : '찜한 상품'}</Link>
              </div>
            </details>
            <details>
              <summary aria-label={english ? 'Language' : '언어 선택'}>{english ? 'EN' : 'KR'}</summary>
              <div className="site-header__mobile-options">
                <button type="button" onClick={() => setLanguage(english ? 'ko' : 'en')}>{english ? 'KR' : 'EN'}</button>
              </div>
            </details>
          </div>
        </nav>
      )}

      {/* 로그아웃 오류 메시지 */}
      {logoutError && (
        <p
          className="site-header__logout-error"
          role="alert"
        >
          {english
            ? 'Could not log out. Try again.'
            : '로그아웃하지 못했습니다. 다시 시도해 주세요.'}
        </p>
      )}

      {/* 검색 패널 */}
      <SearchPanel
        open={utility === 'search'}
        onClose={closeSearch}
        english={english}
      />

      {/* 메인 메뉴 하위 메뉴 */}
      {activeMenu && (
        <div
          className={`site-header__sub site-header__sub--${activeMenu.class}`}
          inert={!menu.open}
        >
          {activeMenu.groups ? (
            <div className="site-header__groups">

              {activeMenu.groups.map(({ id, title, path, items }, index) => (
                <section
                  key={id}
                  className="site-header__group"
                  style={{ '--header-item-order': index }}
                >
                  <p className="site-header__group-title">
                    <Link
                      to={path}
                      onMouseEnter={() => setPreviewImage(null)}
                      onFocus={() => setPreviewImage(null)}
                    >
                      {title}
                    </Link>
                  </p>

                  <ul className="site-header__group-list">
                    {items.map(({ id, name, path, image }) => (
                      <li key={id}>
                        <Link
                          to={path}
                          onMouseEnter={() => setPreviewImage(image)}
                          onFocus={() => setPreviewImage(image)}
                        >
                          <img className="site-header__category-image" src={image} alt="" loading="lazy" width="210" height="109" />
                          {name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}

            </div>
          ) : (
            <ul className="site-header__sub-list">
              {activeMenu.children.map(({ id, name, tabletName, path }, index) => (
                <li key={id} style={{ '--header-item-order': index }}>
                  <Link to={path}>
                    {tabletName ? (
                      <>
                        <span className="site-header__regular-label">{name}</span>
                        <span className="site-header__tablet-label">{tabletName}</span>
                      </>
                    ) : name}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {/* 하위 메뉴 제품 미리보기 이미지 */}
          {subImage && (
            <img
              className="site-header__sub-image"
              src={subImage}
              alt=""
            />
          )}

        </div>
      )}
    </header>
  )
}
