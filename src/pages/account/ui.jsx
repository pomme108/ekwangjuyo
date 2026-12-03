/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { money } from '../../service/sampleData'

const accountNav = [
  ['/mypage/orders', '주문·배송 조회'],
  ['/wishlist', '찜한 상품'],
  ['/cart', '장바구니'],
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

export function AccountTabs({ revised = false }) {
  const { pathname } = useLocation()
  const current = pathname.startsWith('/mypage/addresses')
    ? '/mypage/profile'
    : pathname.startsWith('/mypage/requests')
      ? '/mypage/orders'
      : pathname
  return (
    <nav className="account-side-nav" aria-label="마이페이지 메뉴">
      {pathname === '/mypage' ? (
        <span className="account-side-nav__home" aria-current="page">
          마이페이지 홈
        </span>
      ) : (
        <Link className="account-side-nav__home" to="/mypage">
          마이페이지 홈
        </Link>
      )}
      {accountNav.map(([to, label]) => (
        <Link
          key={to}
          to={to}
          aria-current={current === to || current.startsWith(to + '/') ? 'page' : undefined}
        >
          {revised && to === '/wishlist' ? '위시리스트' : label}
        </Link>
      ))}
    </nav>
  )
}

export function Page({ title, description, actions, crumbs = [], dashboard = false, revised = false, children }) {
  const { pathname } = useLocation()
  const breadcrumb = (
    <nav className="account-crumbs" aria-label="현재 위치">
      <Link to="/">홈</Link>
      {crumbs.map(([to, label]) => (
        <Link key={to} to={to}>{label}</Link>
      ))}
      <span aria-current="page">{title}</span>
    </nav>
  )
  return (
    <main className={'account-page' + (dashboard ? ' account-page--dashboard' : '') + (revised ? ' account-page--revised' : '')}>
      {!revised && breadcrumb}
      <div className="account-shell">
        <aside className="account-shell__sidebar">
          <AccountTabs revised={revised} />
        </aside>
        <details className="account-shell__mobile-menu" key={pathname}>
          <summary>마이메뉴</summary>
          <AccountTabs revised={revised} />
        </details>
        <div className="account-shell__main">
          {revised && breadcrumb}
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

export function ProductPhoto({ product }) {
  const [missing, setMissing] = useState(false)
  return (
    <div className="account-product-photo">
      {!missing && <img src={product.image} alt="" onError={() => setMissing(true)} />}
    </div>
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

export function ProductInfo({ product }) {
  return (
    <div className="account-product-info">
      <ProductPhoto product={product} />
      <div>
        <h2>{product.name}</h2>
        <p>{product.option}</p>
      </div>
    </div>
  )
}

// 주문 내역
export function OrderProduct({ order, summary, children, links, caption }) {
  return (
    <div className="account-order-product">
      <ProductPhoto product={order.product} />
      <div>
        <strong>{order.product.name}</strong>
        <p>
          {summary ? order.status : '수량 1'} · {money(order.product.price)}
        </p>
        {caption && <small className="account-description">{caption}</small>}
        {links && <div className="account-product-links">{links}</div>}
      </div>
      {children && <div className="account-order-product__actions">{children}</div>}
    </div>
  )
}

export function OrderHistoryTabs({ requests = false }) {
  return (
    <nav className="account-order-tabs" aria-label="주문 내역 보기">
      <Link to="/mypage/orders" aria-current={!requests ? 'page' : undefined}>
        주문내역조회
      </Link>
      <Link to={requestsPath} aria-current={requests ? 'page' : undefined}>
        취소·반품·교환 내역
      </Link>
    </nav>
  )
}

// 공통 값과 함수
export function redirectTarget(value) {
  return typeof value === 'string' && (value === '/wishlist' || /^\/mypage(?:\/|$)/.test(value))
    ? value
    : '/mypage'
}

export function toggle(selection, id) {
  const next = new Set(selection)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

export const requestOptions = {
  '배송 완료': [['반품', '반품 신청']],
  '배송 중': [
    ['취소', '배송취소'],
    ['교환', '교환 신청'],
  ],
}

export const requestLabels = { 반품: '반품 신청', 취소: '배송취소 신청', 교환: '교환 신청' }

export const requestsPath = '/mypage/requests'

export const myCrumbs = [['/mypage', '마이페이지']]

export const orderCrumbs = [...myCrumbs, ['/mypage/orders', '주문·배송 조회']]

export const profileCrumbs = [...myCrumbs, ['/mypage/profile', '회원정보 수정']]
