import { Navigate, useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext'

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
