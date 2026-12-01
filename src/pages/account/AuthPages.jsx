import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { authError, login, loginWithGoogle, register, resetPassword } from '../../service/authActions'
import { Action, Check, Field, FormMessage } from './ui'
import { money, orders } from '../../service/sampleData'

function redirectTarget(value) {
  return typeof value === 'string' && (value === '/wishlist' || /^\/mypage(?:\/|$)/.test(value)) ? value : '/mypage'
}

export function RequireAccount({ children }) {
  const { user, ready } = useAccount()
  const { pathname } = useLocation()
  if (!ready) return <main className="account-page account-page--notice" aria-busy="true">
    <h1>마이페이지</h1>
    <p role="status">로그인 상태를 확인하고 있습니다.</p>
  </main>
  return user ? children : <Navigate to="/login" state={{ from: pathname }} replace />
}

function AuthPage({ title, variant, children }) {
  return <main className={'account-auth account-auth--' + variant}>
    <h1>{title}</h1>
    <div className="account-auth__card">{children}</div>
  </main>
}

const demoEmail = 'demo@example.test'
const demoPassword = 'demo1234'

export function LoginPage() {
  const { user, ready, firebaseConfigured, loginDemo } = useAccount()
  const { state } = useLocation()
  const [mode, setMode] = useState('login')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const isReset = mode === 'reset'

  if (ready && user) return <Navigate to={redirectTarget(state?.from)} replace />

  function changeMode(next) {
    setMode(next)
    setMessage(null)
  }

  async function submit(event) {
    event.preventDefault()
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setMessage(null)
    try {
      if (isReset) {
        await resetPassword(email.trim())
        setMessage({ text: '등록된 계정으로 비밀번호 재설정 안내를 보냈습니다.' })
      } else {
        if (email.trim().toLowerCase() === demoEmail && password === demoPassword) {
          event.currentTarget.reset()
          loginDemo()
        } else await login(email.trim(), password)
      }
    } catch (error) {
      setMessage(error.code === 'auth/user-not-found' && isReset
        ? { text: '등록된 계정으로 비밀번호 재설정 안내를 보냈습니다.' }
        : { error: true, text: authError(error) })
    } finally {
      setBusy(false)
    }
  }

  async function googleLogin() {
    if (!firebaseConfigured) {
      setMessage({ text: 'Google 로그인은 Firebase를 설정한 후 이용할 수 있습니다.' })
      return
    }
    setBusy(true)
    setMessage(null)
    try {
      await loginWithGoogle()
    } catch (error) {
      setMessage({ error: true, text: authError(error) })
    } finally {
      setBusy(false)
    }
  }

  return <AuthPage title={isReset ? '비밀번호 찾기' : '로그인'} variant="login">
    {!isReset && <nav className="account-auth__tabs" aria-label="계정 메뉴">
      <Link to="/login" aria-current="page">로그인</Link><Link to="/guest-order">비회원 배송조회</Link>
    </nav>}
    <form key={mode} onSubmit={submit}>
      <Field label={isReset ? '이메일' : '아이디'} name="email" type="email" autoComplete="username"
        placeholder={isReset ? 'example@email.com' : '이메일 주소를 입력해 주세요'} required />
      {!isReset && <Field label="비밀번호" name="password" type="password" autoComplete="current-password"
        placeholder="비밀번호를 입력해 주세요" required />}
      <Action type="submit" kind="primary" disabled={busy || !ready}>{isReset ? '재설정 이메일 보내기' : '로그인'}</Action>
    </form>
    {!isReset && <Action className="account-auth__demo" disabled={busy || !ready} onClick={loginDemo}>
      테스트 계정으로 로그인
    </Action>}
    {!isReset && <div className="account-auth__links">
      <button type="button" disabled={busy} onClick={() => setMessage({ text: '회원가입에 사용한 이메일 주소가 아이디입니다.' })}>아이디 찾기</button>
      <button type="button" disabled={busy} onClick={() => changeMode('reset')}>비밀번호 찾기</button>
      <Link to="/signup" state={state}>회원가입</Link>
    </div>}
    {!isReset ? <div className="account-auth__social">
      <Action className="account-auth__google" disabled={busy || !ready} onClick={googleLogin}>
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11a9.4 9.4 0 0 1-4.08 6.17v5.13h6.61c3.87-3.56 6.08-8.79 6.08-14.8z" />
          <path fill="#34A853" d="M24 44c5.51 0 10.13-1.83 13.53-4.74l-6.61-5.13c-1.83 1.23-4.17 1.96-6.92 1.96-5.32 0-9.84-3.59-11.45-8.42H5.73v5.29A20 20 0 0 0 24 44z" />
          <path fill="#FBBC05" d="M12.55 27.67a12 12 0 0 1 0-7.34v-5.29H5.73a20 20 0 0 0 0 17.92z" />
          <path fill="#EA4335" d="M24 11.91c3 0 5.69 1.03 7.81 3.05l5.85-5.85C34.12 5.8 29.5 4 24 4A20 20 0 0 0 5.73 15.04l6.82 5.29c1.61-4.83 6.13-8.42 11.45-8.42z" />
        </svg>
        Google 로그인
      </Action>
      <Action className="account-auth__kakao" disabled={busy} onClick={() => setMessage({ text: '카카오 로그인은 제공자 설정 후 이용할 수 있습니다.' })}><span className="account-social-icon account-social-icon--kakao" aria-hidden="true" />카카오 로그인</Action>
      <Action className="account-auth__naver" disabled={busy} onClick={() => setMessage({ text: '네이버 로그인은 제공자 설정 후 이용할 수 있습니다.' })}><b aria-hidden="true">N</b>네이버 로그인</Action>
    </div> : <button className="account-auth__back" type="button" disabled={busy} onClick={() => changeMode('login')}>로그인으로 돌아가기</button>}
    <FormMessage message={message} />
  </AuthPage>
}

export function SignupPage() {
  const { state } = useLocation()
  const { user, ready, refreshUser } = useAccount()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  if (ready && user && !busy) return <Navigate to={redirectTarget(state?.from)} replace />

  async function submit(event) {
    event.preventDefault()
    const { name, email, password, confirm } = Object.fromEntries(new FormData(event.currentTarget))
    if (!name.trim()) return setMessage({ error: true, text: '이름을 입력해 주세요.' })
    if (password !== confirm) return setMessage({ error: true, text: '비밀번호가 일치하지 않습니다.' })
    setBusy(true)
    setMessage(null)
    try {
      const profileSaved = await register({ name: name.trim(), email: email.trim(), password })
      refreshUser()
      navigate(redirectTarget(state?.from), { replace: true, state: profileSaved ? null : { profileIncomplete: true } })
    } catch (error) {
      setMessage({ error: true, text: authError(error) })
    } finally {
      setBusy(false)
    }
  }

  return <AuthPage title="회원가입" variant="signup">
    <form onSubmit={submit}>
      <Field label="이름" name="name" autoComplete="name" placeholder="이름을 입력해 주세요" maxLength={80} required />
      <Field label="이메일" name="email" type="email" autoComplete="email" placeholder="example@email.com" required />
      <Field label="비밀번호" name="password" type="password" autoComplete="new-password" placeholder="비밀번호를 입력해 주세요" minLength={6} required />
      <Field label="비밀번호 확인" name="confirm" type="password" autoComplete="new-password" placeholder="비밀번호를 한 번 더 입력해 주세요" minLength={6} required />
      <Check name="consent" required>이용약관 및 개인정보 수집·이용에 동의합니다.</Check>
      <Action type="submit" kind="primary" disabled={busy || !ready}>가입하기</Action>
    </form>
    <Link className="account-auth__back" to="/login" state={state}>로그인으로 돌아가기</Link>
    <FormMessage message={message} />
  </AuthPage>
}

export function GuestOrderPage() {
  const [result, setResult] = useState(null)
  const [message, setMessage] = useState(null)

  function submit(event) {
    event.preventDefault()
    const { name, number, password } = Object.fromEntries(new FormData(event.currentTarget))
    const found = name.trim() === '박민수' && number.trim() === orders[0].id && password === 'demo2026' ? orders[0] : null
    setResult(found)
    setMessage(found ? null : { error: true, text: '일치하는 예시 주문이 없습니다. 입력값을 확인해 주세요.' })
  }

  return <AuthPage title="비회원 배송조회" variant="guest">
    <form onSubmit={submit}>
      <Field label="주문자 이름" name="name" placeholder="주문 시 입력한 이름" required />
      <Field label="주문번호" name="number" placeholder="주문 확인 문자 또는 이메일에서 확인" required />
      <Field label="주문 비밀번호" name="password" type="password" autoComplete="off" placeholder="주문 시 설정한 비밀번호" required />
      <Action type="submit" kind="soft">배송조회</Action>
    </form>
    <Link className="account-auth__back" to="/login">로그인으로 돌아가기</Link>
    {result && <div className="account-panel account-guest-result" role="status">
      <strong>{result.status}</strong><p>{result.id}</p><p>{result.product.name} · {money(result.product.price)}</p>
    </div>}
    <FormMessage message={message} />
  </AuthPage>
}
