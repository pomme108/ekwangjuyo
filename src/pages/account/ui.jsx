import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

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

export function AccountTabs() {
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
          {label}
        </Link>
      ))}
    </nav>
  )
}

export function Page({ title, description, actions, crumbs = [], dashboard = false, children }) {
  const { pathname } = useLocation()
  return (
    <main className={'account-page' + (dashboard ? ' account-page--dashboard' : '')}>
      <nav className="account-crumbs" aria-label="현재 위치">
        <Link to="/">홈</Link>
        {crumbs.map(([to, label]) => (
          <Link key={to} to={to}>
            {label}
          </Link>
        ))}
        <span aria-current="page">{title}</span>
      </nav>
      <div className="account-shell">
        <aside className="account-shell__sidebar">
          <AccountTabs />
        </aside>
        <details className="account-shell__mobile-menu" key={pathname}>
          <summary>마이메뉴</summary>
          <AccountTabs />
        </details>
        <div className="account-shell__main">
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
