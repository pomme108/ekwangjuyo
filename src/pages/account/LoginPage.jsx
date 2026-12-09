import { Action, Field, FormMessage, AuthPage, GoogleIcon, redirectTarget, secretInput } from './ui'
import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { authError, isTestAccount, login, loginTestAccount, loginWithGoogle, resetPassword, testAccount } from '../../service/authActions'

const demoEmail = testAccount.email
const demoPassword = testAccount.password

export function LoginPage() {
  const { user, ready, firebaseConfigured, setMember, guestLookup } = useAccount()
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
        if (isTestAccount(email, password)) {
          // 테스트 계정도 Firebase 회원으로 로그인 (처음이면 회원가입과 같이 만들고 회원정보 저장)
          const created = await loginTestAccount()
          if (created) setMember(created)
        } else await login(email.trim(), password)
      }
    } catch (error) {
      setMessage(
        error.code === 'auth/user-not-found' && isReset
          ? { text: '등록된 계정으로 비밀번호 재설정 안내를 보냈습니다.' }
          : { error: true, text: authError(error) },
      )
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

  return (
    <AuthPage title={isReset ? '비밀번호 찾기' : '로그인'} variant="login">
      {!isReset && (
        <nav className="account-auth__tabs" aria-label="계정 메뉴">
          <Link to="/login" aria-current="page">
            로그인
          </Link>
          {/* 비회원 배송조회 상태면 조회한 주문의 배송조회 화면으로 바로 이동 */}
          <Link to={guestLookup ? '/guest-order/view' : '/guest-order'}>비회원 배송조회</Link>
        </nav>
      )}
      <form key={mode} onSubmit={submit}>
        <Field
          label={isReset ? '이메일' : '아이디'}
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={isReset ? '' : demoEmail}
          placeholder={isReset ? 'example@email.com' : '이메일 주소를 입력해 주세요'}
          required
        />
        {!isReset && (
          <Field
            label="비밀번호"
            name="password"
            {...secretInput()}
            defaultValue={demoPassword}
            placeholder="비밀번호를 입력해 주세요"
            required
          />
        )}
        <Action type="submit" kind="primary" disabled={busy || !ready}>
          {isReset ? '재설정 이메일 보내기' : '로그인'}
        </Action>
      </form>
      {!isReset && (
        <div className="account-auth__links">
          <button
            type="button"
            disabled={busy}
            onClick={() => setMessage({ text: '회원가입에 사용한 이메일 주소가 아이디입니다.' })}
          >
            아이디 찾기
          </button>
          <button type="button" disabled={busy} onClick={() => changeMode('reset')}>
            비밀번호 찾기
          </button>
          <Link to="/signup" state={state}>
            회원가입
          </Link>
        </div>
      )}
      {!isReset ? (
        <div className="account-auth__social">
          <Action className="account-auth__google" disabled={busy || !ready} onClick={googleLogin}>
            <GoogleIcon />
            Google 로그인
          </Action>
          <Action
            className="account-auth__kakao"
            disabled={busy}
            onClick={() => setMessage({ text: '카카오 로그인은 제공자 설정 후 이용할 수 있습니다.' })}
          >
            <span className="account-social-icon account-social-icon--kakao" aria-hidden="true" />
            카카오 로그인
          </Action>
          <Action
            className="account-auth__naver"
            disabled={busy}
            onClick={() => setMessage({ text: '네이버 로그인은 제공자 설정 후 이용할 수 있습니다.' })}
          >
            <b aria-hidden="true">N</b>네이버 로그인
          </Action>
        </div>
      ) : (
        <button
          className="account-auth__back"
          type="button"
          disabled={busy}
          onClick={() => changeMode('login')}
        >
          로그인으로 돌아가기
        </button>
      )}
      <FormMessage message={message} />
    </AuthPage>
  )
}
