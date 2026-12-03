import { useEffect, useRef, useState } from 'react'
import {
  Link,
  NavLink,
  useLocation,
  useNavigate
} from 'react-router-dom'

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
            path: '/products/bowl-set',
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
            path: '/products/rice-bowl-set',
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
            path: '/products/small-dish',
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
            path: '/products/cup-mug',
            image: '/images/header-footer/menu-cup-mug.png'
          },
          {
            id: 1019,
            name: '다기/주기',
            path: '/products/tea-liquor',
            image: '/images/header-footer/menu-tea-liquor.png'
          },
          {
            id: 1020,
            name: '수저받침',
            path: '/products/rest',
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
            path: '/products/object',
            image: '/images/header-footer/menu-object.png'
          },
          {
            id: 1023,
            name: '커트러리',
            path: '/products/cutlery',
            image: '/images/header-footer/menu-cutlery.png'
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
      {
        id: 21,
        name: '브랜드 소개',
        path: '/brand/about'
      },
      {
        id: 22,
        name: '매거진',
        path: '/brand/journal'
      },
      {
        id: 23,
        name: '뉴스',
        path: '/brand/news'
      },
      {
        id: 24,
        name: '스토어',
        path: '/brand/store'
      },
    ],
  },
  {
    id: 3,
    menu: '커뮤니티',
    path: '/community',
    class: 'community',
    children: [
      {
        id: 31,
        name: '공지사항',
        path: '/community/notice'
      },
      {
        id: 32,
        name: 'FAQ',
        path: '/community/faq'
      },
      {
        id: 33,
        name: '문의하기',
        path: '/community/contact'
      },
      {
        id: 34,
        name: '상품리뷰',
        path: '/community/review'
      },
      {
        id: 35,
        name: '프로모션',
        path: '/community/promotion'
      },
    ],
  },
  {
    id: 4,
    menu: '파트너십',
    path: '/partnership',
    class: 'partnership',
    children: [
      {
        id: 41,
        name: '다이닝 솔루션',
        path: '/partnership/dining'
      },
      {
        id: 42,
        name: '협업 문의',
        path: '/partnership/contact'
      },
    ],
  },
]

const englishMenu = [
  'Products',
  'About',
  'Community',
  'Partnership'
]

const menuSlideDuration = 380

export const Header = () => {
  const [active, setActive] = useState(null)
  const [menuClosing, setMenuClosing] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)
  const [utility, setUtility] = useState(null)
  const [logoutError, setLogoutError] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  const { pathname, key, state } = useLocation()

  const {
    user,
    language,
    setLanguage,
    cart,
    logout
  } = useAccount()

  const navigate = useNavigate()
  const header = useRef(null)
  const closeTimer = useRef(null)

  // 메인 페이지에서만 헤더를 영상 위에 겹침
  const isOverlay = pathname === '/'
  const english = language === 'en'

  // ==============================
  // 스크롤 상태
  // ==============================

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0)
    }

    handleScroll()

    window.addEventListener('scroll', handleScroll, {
      passive: true
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [pathname])

  // 활성화된 메뉴 및 제품 미리보기 이미지
  const activeMenu = mainMenu.find(menu => menu.id === active)
  const subImage = previewImage ?? activeMenu?.image

  // ==============================
  // 메인 메뉴 열기 및 닫기
  // ==============================

  // 기존 닫힘 타이머 취소
  function keepMenu() {
    clearTimeout(closeTimer.current)
    closeTimer.current = null
  }

  // 메뉴 열기 및 이미지 초기화
  function openMenu(id) {
    keepMenu()
    setMenuClosing(false)
    setActive(id)
    setPreviewImage(null)
  }

  // 메뉴 닫기 지연
  function closeMenu() {
    if (!active || menuClosing) return
    keepMenu()

    closeTimer.current = setTimeout(() => {
      setMenuClosing(true)
      closeTimer.current = setTimeout(() => {
        setActive(null)
        setPreviewImage(null)
        setMenuClosing(false)
        closeTimer.current = null
      }, menuSlideDuration)
    }, 80)
  }

  // 컴포넌트 제거 시 타이머 정리
  useEffect(() => {
    return () => {
      clearTimeout(closeTimer.current)
    }
  }, [])

  // ==============================
  // 페이지 이동 시 메뉴 초기화
  // ==============================

  useEffect(() => {
    clearTimeout(closeTimer.current)
    closeTimer.current = null

    setActive(null)
    setMenuClosing(false)
    setPreviewImage(null)
    setUtility(state?.openSearch ? 'search' : null)
  }, [key, state])

  // ==============================
  // 외부 클릭 및 ESC 키 처리
  // ==============================

  useEffect(() => {
    if (!utility || utility === 'search') return

    function outside(event) {
      if (
        header.current &&
        !header.current.contains(event.target)
      ) {
        setUtility(null)
      }
    }

    function escape(event) {
      if (event.key !== 'Escape') return

      header.current
        ?.querySelector(
          `[data-utility-trigger="${utility}"]`
        )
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

  // ==============================
  // 사용자 메뉴
  // ==============================

  // 사용자 메뉴 열기 및 닫기
  function toggle(name) {
    openMenu(null)

    setUtility(current =>
      current === name ? null : name
    )
  }

  // 사용자 메뉴 마우스 진입
  function hoverUtility(event, name) {
    if (event.pointerType !== 'mouse') return

    openMenu(null)
    setUtility(name)
  }

  // 사용자 메뉴 마우스 이탈
  function leaveUtility(event, name) {
    if (event.pointerType !== 'mouse') return

    setUtility(current =>
      current === name ? null : current
    )
  }

  // ==============================
  // 언어 선택
  // ==============================

  function selectLanguage(value) {
    setLanguage(value)

    header.current
      ?.querySelector('[data-utility-trigger="lang"]')
      ?.focus()

    setUtility(null)
  }

  // ==============================
  // 로그아웃
  // ==============================

  async function signOut() {
    setLogoutError(false)

    try {
      await logout()

      setUtility(null)

      navigate('/login', {
        replace: true
      })
    } catch {
      setLogoutError(true)
    }
  }

  const accountLabel = english
    ? 'My account'
    : '마이페이지'

  const loginLabel = english
    ? 'Log in / Sign up'
    : '로그인/회원가입'

  const logoutLabel = english
    ? 'Log out'
    : '로그아웃'

  const accountLink = user ? (
    <Link to="/mypage">
      {accountLabel}
    </Link>
  ) : (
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

  // ==============================
  // 검색창 닫기
  // ==============================

  function closeSearch() {
    setUtility(null)
  }

  return (
    <header
      ref={header}
      className={`site-header${isOverlay ? ' site-header--overlay' : ''}${isOverlay && isScrolled ? ' site-header--scrolled' : ''}`}
      style={{ '--header-menu-slide-duration': `${menuSlideDuration}ms` }}
      data-menu-open={activeMenu && !menuClosing ? 'true' : undefined}
      data-utility={utility ?? undefined}
      onMouseLeave={closeMenu}
    >
      <div className="site-header__inner">

        {/* 모바일 메뉴 버튼 */}
        <button
          type="button"
          className="site-header__mobile-menu"
          aria-label={english ? 'Menu' : '메뉴'}
          data-utility-trigger="mobile"
          aria-expanded={utility === 'mobile'}
          onClick={() => toggle('mobile')}
        >
          <span aria-hidden="true" />
        </button>

        {/* ==============================
            메인 메뉴
        ============================== */}

        <nav
          className="site-header__nav"
          aria-label={english ? 'Main navigation' : '주 메뉴'}
        >
          {mainMenu.map(({ id, menu, path }, index) => (
            <NavLink
              key={id}
              to={path}
              data-active={active === id ? 'true' : undefined}
              onMouseEnter={() => {
                if (!utility) openMenu(id)
              }}
              onMouseLeave={closeMenu}
              onFocus={() => {
                if (!utility) openMenu(id)
              }}
            >
              {english ? englishMenu[index] : menu}
            </NavLink>
          ))}
        </nav>

        {/* ==============================
            로고
        ============================== */}

        <Link
          className={`site-header__logo${isOverlay ? ' site-header__logo--home' : ''}`}
          to="/"
          aria-label={english ? 'KWANGJUYO home' : '광주요 홈'}
        >
          <picture>
            <source media="(max-width: 800px)" srcSet="/images/header-footer/mobile-logo.png" />
            <img
              src="/images/header-footer/logo.png"
              alt={english ? 'KWANGJUYO' : '광주요'}
            />
          </picture>
        </Link>

        {/* ==============================
            사용자 메뉴
        ============================== */}

        <div className="site-header__utilities">

          {/* 언어 선택 */}
          <div
            className="site-header__lang"
            onPointerEnter={event =>
              hoverUtility(event, 'lang')
            }
            onPointerLeave={event =>
              leaveUtility(event, 'lang')
            }
          >
            <button
              type="button"
              aria-label={
                english
                  ? 'Language: English'
                  : '언어 선택: 한국어'
              }
              data-utility-trigger="lang"
              aria-expanded={utility === 'lang'}
              onClick={event =>
                event.detail &&
                event.nativeEvent.pointerType === 'mouse'
                  ? hoverUtility(event.nativeEvent, 'lang')
                  : toggle('lang')
              }
            >
              {english ? 'EN' : 'KR'}
            </button>

            {utility === 'lang' && (
              <div className="site-header__utility-popup site-header__language-panel">
                {[
                  ['ko', '한국어', 'KR'],
                  ['en', 'English', 'EN']
                ].map(([value, name, code]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={language === value}
                    onClick={() => selectLanguage(value)}
                  >
                    <span lang={value}>
                      {name}
                    </span>

                    <span>
                      {code}
                    </span>

                    <span aria-hidden="true">
                      {language === value ? '✓' : ''}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <nav
            className="site-header__shortcuts"
            aria-label={
              english ? 'Shortcuts' : '사용자 메뉴'
            }
          >

            {/* 계정 메뉴 */}
            <div
              className="site-header__account"
              onPointerEnter={event =>
                hoverUtility(event, 'account')
              }
              onPointerLeave={event =>
                leaveUtility(event, 'account')
              }
            >
              <button
                type="button"
                data-utility-trigger="account"
                aria-expanded={utility === 'account'}
                aria-label={english ? 'Account' : '계정'}
                onClick={event =>
                  event.detail &&
                  event.nativeEvent.pointerType === 'mouse'
                    ? hoverUtility(event.nativeEvent, 'account')
                    : toggle('account')
                }
              >
                <img
                  src="/images/header-footer/account.svg"
                  alt=""
                  className="site-header__account-icon"
                />
              </button>

              {utility === 'account' && (
                <ul className="site-header__utility-popup site-header__account-menu">

                  {!user && (
                    <li>
                      <Link to="/login">
                        {loginLabel}
                      </Link>
                    </li>
                  )}

                  <li>
                    {accountLink}
                  </li>

                  {logoutButton && (
                    <li>
                      {logoutButton}
                    </li>
                  )}

                </ul>
              )}
            </div>

            {/* 검색 */}
            <button
              type="button"
              aria-label={english ? 'Search' : '검색'}
              aria-haspopup="dialog"
              data-utility-trigger="search"
              onClick={() => toggle('search')}
            >
              <img
                src="/images/header-footer/search.svg"
                alt=""
              />
            </button>

            {/* 찜 상품 */}
            {user && (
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
            )}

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

              {Object.keys(cart).length > 0 && (
                <span aria-hidden="true" />
              )}
            </Link>

          </nav>
        </div>
      </div>

      {/* ==============================
          모바일 메뉴
      ============================== */}

      {utility === 'mobile' && (
        <nav
          className="site-header__mobile-panel"
          aria-label={english ? 'Menu' : '메뉴'}
        >
          {mainMenu.map(({ id, menu, path }, index) => (
            <Link
              key={id}
              to={path}
            >
              {english ? englishMenu[index] : menu}
            </Link>
          ))}

          {!user && (
            <Link to="/login">
              {loginLabel}
            </Link>
          )}

          {accountLink}

          {logoutButton}

          {user && (
            <Link to="/wishlist">
              {english ? 'Wishlist' : '찜한 상품'}
            </Link>
          )}

          <button
            type="button"
            onClick={() => toggle('lang')}
          >
            {english
              ? 'Language · EN'
              : '언어 선택 · KR'}
          </button>
        </nav>
      )}

      {/* ==============================
          로그아웃 오류 메시지
      ============================== */}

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

      {/* ==============================
          검색 패널
      ============================== */}

      <SearchPanel
        open={utility === 'search'}
        onClose={closeSearch}
        english={english}
      />

      {/* ==============================
          메인 메뉴 하위 메뉴
      ============================== */}

      {activeMenu && (
        <div
          className={`site-header__sub site-header__sub--${activeMenu.class}`}
          inert={menuClosing}
          onMouseEnter={keepMenu}
          onMouseLeave={closeMenu}
        >
          {activeMenu.groups ? (
            <div key={activeMenu.id} className="site-header__groups">

              {activeMenu.groups.map(
                ({ id, title, path, items }, index) => (
                  <section
                    key={id}
                    className="site-header__group"
                    style={{ '--header-item-order': index }}
                  >
                    <p className="site-header__group-title">
                      <Link
                        to={path}
                        onMouseEnter={() =>
                          setPreviewImage(null)
                        }
                        onFocus={() =>
                          setPreviewImage(null)
                        }
                      >
                        {title}
                      </Link>
                    </p>

                    <ul className="site-header__group-list">
                      {items.map(
                        ({ id, name, path, image }) => (
                          <li key={id}>
                            <Link
                              to={path}
                              onMouseEnter={() =>
                                setPreviewImage(image)
                              }
                              onFocus={() =>
                                setPreviewImage(image)
                              }
                            >
                              {name}
                            </Link>
                          </li>
                        )
                      )}
                    </ul>
                  </section>
                )
              )}

            </div>
          ) : (
            <ul key={activeMenu.id} className="site-header__sub-list">
              {activeMenu.children.map(
                ({ id, name, path }, index) => (
                  <li key={id} style={{ '--header-item-order': index }}>
                    <Link to={path}>
                      {name}
                    </Link>
                  </li>
                )
              )}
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