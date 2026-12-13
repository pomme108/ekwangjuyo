/* eslint-disable react-refresh/only-export-components */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { onboardingRedirect, useAccount } from './AccountContext'
import './scss/member-profile.scss'
import '../product/scss/dinnerware-sets.scss' // 페이지 번호 버튼(.dinnerware-sets__pagination) 디자인 재사용
import { money } from '../../service/sampleData'
import { findProduct } from '../../service/accountProducts'

// 상품 → 상품 상세 주소 (예전 주문처럼 주소가 없으면 상품번호로 찾음)
export const productLink = product => product?.link || findProduct(product?.id)?.link || null

const accountNav = [
  ['/mypage/orders', '주문·배송 조회'],
  ['/wishlist', '위시리스트'],
  ['/mypage/benefits', '쿠폰·적립금'],
  ['/mypage/profile', '회원정보 수정'],
  ['/mypage/recent', '최근 본 상품'],
  ['/mypage/posts', '나의 게시글'],
]

export function Action({ to, kind = '', className = '', type = 'button', children, ...props }) {
  const style = ['account-action', kind && 'account-action--' + kind, className].filter(Boolean).join(' ')
  return to ? (
    <Link className={style} to={to} {...props}>
      {children}
    </Link>
  ) : (
    <button className={style} type={type} {...props}>
      {children}
    </button>
  )
}

export function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11a9.4 9.4 0 0 1-4.08 6.17v5.13h6.61c3.87-3.56 6.08-8.79 6.08-14.8z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.51 0 10.13-1.83 13.53-4.74l-6.61-5.13c-1.83 1.23-4.17 1.96-6.92 1.96-5.32 0-9.84-3.59-11.45-8.42H5.73v5.29A20 20 0 0 0 24 44z"
      />
      <path fill="#FBBC05" d="M12.55 27.67a12 12 0 0 1 0-7.34v-5.29H5.73a20 20 0 0 0 0 17.92z" />
      <path
        fill="#EA4335"
        d="M24 11.91c3 0 5.69 1.03 7.81 3.05l5.85-5.85C34.12 5.8 29.5 4 24 4A20 20 0 0 0 5.73 15.04l6.82 5.29c1.61-4.83 6.13-8.42 11.45-8.42z"
      />
    </svg>
  )
}

// 회원정보·배송지 입력 단계에서는 메뉴를 눌러도 이동하지 않도록 링크 대신 비활성 글자로 표시
export function MenuLink({ to, locked, children, ...props }) {
  return locked ? (
    <span {...props} className={[props.className, 'is-locked'].filter(Boolean).join(' ')} aria-disabled="true">
      {children}
    </span>
  ) : (
    <Link to={to} {...props}>{children}</Link>
  )
}

export function AccountTabs() {
  const { pathname } = useLocation()
  const { onboarding } = useAccount()
  const locked = Boolean(onboarding)
  const current = pathname.startsWith('/mypage/addresses')
    ? '/mypage/profile'
    : pathname.startsWith('/mypage/requests')
      ? '/mypage/orders'
      : pathname
  return (
    <nav className="account-side-nav" aria-label="마이페이지 메뉴">
      {pathname === '/mypage' ? (
        <span className="account-side-nav__home" aria-current="page">
          마이페이지
        </span>
      ) : (
        <MenuLink className="account-side-nav__home" to="/mypage" locked={locked}>
          마이페이지
        </MenuLink>
      )}
      {accountNav.map(([to, label]) => (
        <MenuLink
          key={to}
          to={to}
          locked={locked}
          aria-current={current === to || current.startsWith(to + '/') ? 'page' : undefined}
        >
          {label}
        </MenuLink>
      ))}
    </nav>
  )
}

// 접히는 상품 목록: limit개 + 다음 1개는 절반만(아래로 흐려짐) 보이고, 흐려진 곳 가운데 ··· 버튼으로 펼침 · ∧ 버튼으로 접음
// 주문·결제의 주문 상품, 주문 완료 · 비회원 배송조회의 주문 상품에 같이 사용
export function CollapsibleList({ items, limit = 3, as: Tag = 'ul', className = '', id, label, children }) {
  const [open, setOpen] = useState(false)
  const [layout, setLayout] = useState(null)
  const listRef = useRef(null)
  const toggleRef = useRef(null)
  const collapsible = items.length > limit
  const collapsed = collapsible && !open
  useLayoutEffect(() => {
    if (!collapsed) return setLayout(null)
    const measure = () => {
      const list = listRef.current, toggle = toggleRef.current, next = list?.children[limit]
      if (!list || !toggle || !next) return
      // 목록은 다음 항목의 절반까지 · 버튼은 목록 아래 원래 자리(부모 간격 포함)에서 흐려진 부분 안으로 올림
      const height = list.clientTop + next.offsetTop + next.offsetHeight / 2
      const space = toggle.offsetTop - (list.offsetTop + list.offsetHeight)
      // 흐려지는 높이: 보이는 절반의 60% (항목이 커도 상품명 글씨까지 덮도록 항목 크기에 맞춤)
      const fade = Math.round(next.offsetHeight / 2 * 0.6)
      setLayout({ height, space, fade })
    }
    measure()
    // 상품 사진이 늦게 뜨면 항목 높이가 바뀌므로, 화면 크기뿐 아니라 항목 크기가 바뀔 때마다 다시 계산
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    if (observer) for (const child of listRef.current?.children ?? []) observer.observe(child)
    window.addEventListener('resize', measure)
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure) }
  }, [collapsed, limit, items.length])
  return <>
    <Tag ref={listRef} id={id} className={['account-collapsible', className, collapsed && 'is-collapsed'].filter(Boolean).join(' ')} style={collapsed && layout ? { maxHeight: layout.height, '--collapsible-fade': layout.fade + 'px' } : undefined}>
      {(collapsed ? items.slice(0, limit + 1) : items).map(children)}
    </Tag>
    {collapsible && <div ref={toggleRef} className="account-more-toggle"
      style={collapsed && layout ? { transform: `translateY(${-(layout.space + 31)}px)`, marginBottom: -(layout.space + 28) } : undefined}>
      <button type="button" aria-expanded={open} aria-controls={id} aria-label={open ? label + ' 접기' : `${label} ${items.length - limit}개 더 보기`} onClick={() => setOpen(value => !value)}>
        {open
          ? <svg width="12" height="7" viewBox="0 0 12 7" aria-hidden="true"><path d="M1 6l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          : <span aria-hidden="true">···</span>}
      </button>
    </div>}
  </>
}

// 페이지 번호: 상품 목록과 같은 페이지 버튼 (최근 본 상품 · 나의 게시글 · 주문·배송 조회)
export function Pagination({ page, pageCount, onChange, label }) {
  if (pageCount <= 1) return null
  return (
    <nav className="dinnerware-sets__pagination" aria-label={label + ' 페이지 이동'}>
      <button type="button" aria-label="이전 페이지" disabled={page === 1} onClick={() => onChange(page - 1)}>‹</button>
      {Array.from({ length: pageCount }, (_, index) => (
        <button key={index + 1} type="button" aria-current={page === index + 1 ? 'page' : undefined} onClick={() => onChange(index + 1)}>
          {index + 1}
        </button>
      ))}
      <button type="button" aria-label="다음 페이지" disabled={page === pageCount} onClick={() => onChange(page + 1)}>›</button>
    </nav>
  )
}

// 요약 박스: 마이페이지 첫 줄(쿠폰 · 적립금 · 찜한 상품)과 쿠폰·적립금 페이지 보유 현황에 같이 사용
// 제목은 왼쪽 위, 수량·금액은 가운데 / to가 있으면 링크
export function SummaryBar({ items }) {
  return (
    <div className="account-summary">
      {items.map(({ label, value, to }) =>
        to ? <Link key={label} to={to}>{label}<strong>{value}</strong></Link>
          : <div key={label}>{label}<strong>{value}</strong></div>,
      )}
    </div>
  )
}

// 복사 버튼: 누르면 text를 클립보드에 복사하고 잠깐 '복사됨'으로 바뀜
export function CopyButton({ text, className = '', label = '복사', children }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }
  return (
    <button type="button" className={className} onClick={copy} aria-label={`${text} 복사`}>
      {children}
      <span className="account-copy__state" aria-live="polite">{copied ? '복사됨' : label}</span>
    </button>
  )
}

export function Page({ title, description, actions, crumbs = [], dashboard = false, children }) {
  const { pathname } = useLocation()
  const { onboarding } = useAccount()
  const locked = Boolean(onboarding)
  const redirect = onboardingRedirect(onboarding, pathname)
  if (redirect) return <Navigate to={redirect} replace />
  const breadcrumb = (
    <nav className="account-crumbs" aria-label="현재 위치">
      <MenuLink to="/" locked={locked}>홈</MenuLink>
      {crumbs.map(([to, label]) => (
        <MenuLink key={to} to={to} locked={locked}>{label}</MenuLink>
      ))}
      <span aria-current="page">{title}</span>
    </nav>
  )
  return (
    <main className={'account-page' + (dashboard ? ' account-page--dashboard' : '') + ' account-page--revised'}>
      <div className="account-shell">
        <aside className="account-shell__sidebar">
          <AccountTabs />
        </aside>
        <details className={'account-shell__mobile-menu' + (locked ? ' is-locked' : '')} key={pathname}>
          <summary
            aria-disabled={locked || undefined}
            onClick={locked ? event => event.preventDefault() : undefined}
          >
            메뉴보기
          </summary>
          <AccountTabs />
        </details>
        <div className="account-shell__main">
          {breadcrumb}
          <div className="account-page__heading">
            <h1>{title}</h1>
            {actions && <div className="account-actions">{actions}</div>}
          </div>
          {description && <p className="account-description">{description}</p>}
          <div className="account-content">{children}</div>
        </div>
      </div>
    </main>
  )
}

// 비밀번호 칸: 브라우저(구글 비밀번호 관리자 등)의 '안전한 비밀번호 추천'·저장 팝업이 뜨지 않게
// password 칸은 그대로 두고(영문 입력 고정 · 한글 입력기 조합으로 커서가 밀리는 문제 없음)
// 자동완성 종류를 one-time-code로 지정 → 크롬 비밀번호 관리자가 비밀번호 칸으로 다루지 않음
// eslint-disable-next-line react-refresh/only-export-components
export function secretInput(visible = false) {
  return {
    type: visible ? 'text' : 'password',
    autoComplete: 'one-time-code',
    autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false,
    'data-lpignore': 'true', 'data-1p-ignore': 'true', 'data-form-type': 'other',
  }
}

export function Field({ label, className, ...props }) {
  return (
    <label className={'account-field ' + (className ?? '')}>
      <span>{label}</span>
      <input {...props} />
    </label>
  )
}

export function Check({ children, inputRef, ...props }) {
  return (
    <label className="account-check">
      <input type="checkbox" ref={inputRef} {...props} />
      {children}
    </label>
  )
}

export function ProductPhoto({ product, inline = false, onOpen, to }) {
  const [missing, setMissing] = useState(false)
  const Wrapper = to ? Link : onOpen ? 'button' : inline ? 'span' : 'div'
  const extra = to ? { to, 'aria-label': product.name + ' 상품 보기' }
    : onOpen ? { type: 'button', onClick: onOpen, 'aria-label': product.name + ' 상세보기' } : {}
  return (
    <Wrapper className="account-product-photo" {...extra}>
      {!missing && <img src={product.image} alt="" onError={() => setMissing(true)} />}
    </Wrapper>
  )
}

export function FormMessage({ message }) {
  return (
    <p className={'account-message' + (message?.error ? ' account-message--error' : '')} role="status">
      {message?.text}
    </p>
  )
}

// 로그인 및 공통 폼
export function RequireAccount({ children }) {
  const { user, ready } = useAccount()
  const { pathname } = useLocation()
  if (!ready)
    return (
      <main className="account-page account-page--notice" aria-busy="true">
        <h1>마이페이지</h1>
        <p role="status">로그인 상태를 확인하고 있습니다.</p>
      </main>
    )
  return user ? children : <Navigate to="/login" state={{ from: pathname }} replace />
}

export function AuthPage({ title, variant, children }) {
  return (
    <main className={'account-auth account-auth--' + variant}>
      <h1>{title}</h1>
      <div className="account-auth__card">{children}</div>
    </main>
  )
}

// 상품 선택
export function SelectAll({ ids, selection, onChange }) {
  const ref = useRef(null)
  const count = ids.filter((id) => selection.has(id)).length
  const allSelected = Boolean(ids.length && count === ids.length)

  useEffect(() => {
    ref.current.indeterminate = count > 0 && !allSelected
  }, [count, allSelected])

  return (
    <Check
      inputRef={ref}
      checked={allSelected}
      disabled={!ids.length}
      onChange={() => onChange(new Set(allSelected ? [] : ids))}
    >
      전체 선택 ({count}/{ids.length})
    </Check>
  )
}

export function ProductInfo({ product, price, children, onOpen }) {
  return (
    <div className="account-product-info">
      <ProductPhoto product={product} onOpen={onOpen} />
      <div>
        <h2>{onOpen ? <button type="button" className="account-product-info__name" onClick={onOpen}>{product.name}</button> : product.name}</h2>
        {price != null && <strong className="account-product-price">{price}</strong>}
        {product.option && <p>{product.option}</p>}
        {children}
      </div>
    </div>
  )
}

// 작성한 후기는 주문과 상품별로 확인하고, 예전 게시글은 상품으로 확인합니다.
export function hasOrderReview(posts, orderId, productId) {
  return posts.some(post => String(post.productId) === String(productId)
    && (!post.orderId || String(post.orderId) === String(orderId)))
}

// 주문 내역
export function OrderProduct({ order, summary, children, links, caption }) {
  return (
    <div className="account-order-product">
      <ProductPhoto product={order.product} to={productLink(order.product)} />
      <div>
        <strong>{productLink(order.product) ? <Link className="account-product-link" to={productLink(order.product)}>{order.product.name}</Link> : order.product.name}{order.items?.length > 1 ? " 외 " + (order.items.length - 1) + "종" : ""}</strong>
        <p>
          {summary ? order.status : '수량 ' + (order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 1)} · {money(order.total ?? order.product.price)}
        </p>
        {order.items?.length > 1 && (
          <details className="account-order-items">
            <summary>구매상품 <span aria-hidden="true" /></summary>
            <ul>
              {order.items.map(({ product, quantity }, index) => (
                <li key={product.id + '-' + index}>
                  {productLink(product) ? <Link className="account-product-link" to={productLink(product)}>{product.name}</Link> : product.name}
                  {product.option ? ' (' + product.option + ')' : ''} · {quantity}개
                </li>
              ))}
            </ul>
          </details>
        )}
        {caption && <small className="account-description">{caption}</small>}
        {links && <div className="account-product-links">{links}</div>}
      </div>
      {children && <div className="account-order-product__actions">{children}</div>}
    </div>
  )
}

// 공통 값과 함수
export function redirectTarget(value) {
  const supportDestinations = [
    '/brand/store',
    '/products',
    '/community/faq',
    '/community/faq?category=' + encodeURIComponent('결제'),
  ]
  return typeof value === 'string' && (
    value === '/wishlist' || value === '/cart' || /^\/mypage(?:\/|$)/.test(value) || supportDestinations.includes(value)
    || /^\/products\/detail\/[^/?#]+$/.test(value)
  ) ? value : '/mypage'
}

export function toggle(selection, id) {
  const next = new Set(selection)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

// 주문 상태별로 할 수 있는 요청
// 주문취소: 배송 전이라 바로 취소 / 배송취소·교환·반품: 사유를 적어 신청
export const requestOptions = {
  '입금 전': [['주문취소', '주문취소']],
  '결제 완료': [['주문취소', '주문취소']],
  '배송 준비 중': [['주문취소', '주문취소']],
  '배송 중': [
    ['취소', '배송취소'],
    ['교환', '교환 신청'],
  ],
  '배송 완료': [
    ['반품', '반품 신청'],
    ['교환', '교환 신청'],
  ],
}

// 주문일로부터 2개월이 지나면 반품 · 교환 신청 불가 (주문취소 · 배송취소는 그대로)
export const requestLimitMonths = 2
export function requestOptionsFor(order) {
  const options = requestOptions[order?.status] ?? []
  const [y, m, d] = String(order?.date ?? '').split('.').map(Number)
  const limit = new Date(y, m - 1 + requestLimitMonths, d)
  const expired = !Number.isNaN(limit.getTime()) && new Date() >= limit
  return expired ? options.filter(([type]) => type !== '반품' && type !== '교환') : options
}

export const requestLabels = { 주문취소: '주문취소', 반품: '반품 신청', 취소: '배송취소 신청', 교환: '교환 신청' }

// 주문취소 · 배송취소 · 반품 신청 버튼은 붉은 글씨
export const dangerRequestTypes = new Set(['주문취소', '취소', '반품'])

export const requestsPath = '/mypage/requests'

// 붉은 글씨로 보여 줄 주문 상태: 주문취소 중 · 취소 요청 중 · 반품 요청 중
export const cancelLike = order => Boolean(order?.cancelled) || ['취소', '반품'].includes(order?.request?.type)

export const myCrumbs = [['/mypage', '마이페이지']]

export const orderCrumbs = [...myCrumbs, ['/mypage/orders', '주문·배송 조회']]

export const profileCrumbs = [...myCrumbs, ['/mypage/profile', '회원정보 수정']]
