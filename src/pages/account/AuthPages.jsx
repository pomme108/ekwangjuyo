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
const demoPassword = 'GJ-e752c4cfb5ce2bbd!'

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
        defaultValue={isReset ? '' : demoEmail} placeholder={isReset ? 'example@email.com' : '이메일 주소를 입력해 주세요'} required />
      {!isReset && <Field label="비밀번호" name="password" type="password" autoComplete="current-password"
        defaultValue={demoPassword} placeholder="비밀번호를 입력해 주세요" required />}
      <Action type="submit" kind="primary" disabled={busy || !ready}>{isReset ? '재설정 이메일 보내기' : '로그인'}</Action>
    </form>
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

const signupAgreements = [
  ['terms', '이용약관에 동의합니다. (필수)', '/terms'],
  ['privacy', '개인정보 처리방침에 동의합니다. (필수)', '/privacy'],
  ['sms', 'SMS 수신 동의 (선택)'],
  ['marketingEmail', '이메일 수신 동의 (선택)'],
]

function SignupPassword({ label, name, placeholder, children }) {
  const [visible, setVisible] = useState(false)
  return <div className="signup-field">
    <label htmlFor={'signup-' + name}>{label}</label>
    <div className="signup-password">
      <input id={'signup-' + name} name={name} type={visible ? 'text' : 'password'}
        placeholder={placeholder} autoComplete="new-password" minLength={10} maxLength={16} required />
      <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? '비밀번호 숨기기' : '비밀번호 표시'} aria-pressed={visible}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
          {!visible && <path d="m3 3 18 18" />}
        </svg>
      </button>
    </div>
    {children}
  </div>
}

function SignupPhone({ name, label, mobile = false }) {
  return <div className="signup-field">
    <span>{label}</span>
    <div className="signup-triplet">
      <select name={name + 'Prefix'} aria-label={label + ' 앞번호'} defaultValue={mobile ? '010' : '02'} required>
        {(mobile ? ['010','011','016','017','018','019'] : ['02','031','032','033','041','042','043','044','051','052','053','054','055','061','062','063','064','070']).map(code => <option key={code}>{code}</option>)}
      </select>
      <input name={name + 'Middle'} aria-label={label + ' 중간번호'} type="tel" inputMode="numeric" pattern="[0-9]{3,4}" maxLength={4} required />
      <input name={name + 'Last'} aria-label={label + ' 끝번호'} type="tel" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} required />
    </div>
  </div>
}

function SignupDate({ name, label, calendar = false }) {
  return <div className="signup-field">
    <span>{label}</span>
    <div className="signup-triplet">
      {['년','월','일'].map((part, i) => <input key={part} name={name + i} aria-label={label + ' ' + part} placeholder={part} inputMode="numeric" pattern={i === 0 ? '[0-9]{4}' : '[0-9]{1,2}'} maxLength={i === 0 ? 4 : 2} />)}
    </div>
    {calendar && <div className="signup-radio">
      <label><input type="radio" name="calendar" value="solar" defaultChecked />양력</label>
      <label><input type="radio" name="calendar" value="lunar" />음력</label>
    </div>}
  </div>
}

export function SignupPage() {
  const { state } = useLocation()
  const { user, ready, refreshUser } = useAccount()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const [agreements, setAgreements] = useState({})
  const [agreementDetail, setAgreementDetail] = useState(null)
  const [socialMessage, setSocialMessage] = useState(null)
  const [addressMessage, setAddressMessage] = useState(false)
  const allAgreed = signupAgreements.every(([key]) => agreements[key])
  if (ready && user && !busy) return <Navigate to={redirectTarget(state?.from)} replace />

  async function submit(event) {
    event.preventDefault()
    const { name, email, password, confirm } = Object.fromEntries(new FormData(event.currentTarget))
    if (!name.trim()) return setMessage({ error: true, text: '이름을 입력해 주세요.' })
    if (password !== confirm) return setMessage({ error: true, text: '비밀번호가 일치하지 않습니다.' })
    const groups = [/[a-zA-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter(pattern => pattern.test(password)).length
    if (password.length < 10 || password.length > 16 || groups < 2) return setMessage({ error: true, text: '비밀번호는 문자·숫자·특수문자 중 두 가지 이상으로 10~16자를 사용해 주세요.' })
    if (!agreements.terms || !agreements.privacy) return setMessage({ error: true, text: '필수 약관에 동의해 주세요.' })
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
    <div className="account-auth__social signup-social">
      <Action className="account-auth__kakao" onClick={() => setSocialMessage({ text: '카카오 간편 회원가입은 제공자 설정 후 이용할 수 있습니다.' })}><span className="account-social-icon account-social-icon--kakao" aria-hidden="true" />카카오 간편 회원가입</Action>
      <Action className="account-auth__naver" onClick={() => setSocialMessage({ text: '네이버 간편 회원가입은 제공자 설정 후 이용할 수 있습니다.' })}><b aria-hidden="true">N</b>네이버 간편 회원가입</Action>
    </div>
    <FormMessage message={socialMessage} />
    <form className="signup-form" onSubmit={submit}>
      <section className="signup-section" aria-labelledby="signup-basic">
        <h2 id="signup-basic">기본정보</h2>
        <div className="signup-field">
          <Field label="아이디 *" name="username" placeholder="아이디를 입력해 주세요" autoComplete="off" pattern="[a-z0-9]{4,16}" minLength={4} maxLength={16} required />
          <small>영문 소문자/숫자, 4~16자</small>
        </div>
        <SignupPassword label="비밀번호 *" name="password" placeholder="비밀번호를 입력해 주세요"><small>영문 대소문자·숫자·특수문자 중 2가지 이상 조합, 10~16자</small></SignupPassword>
        <SignupPassword label="비밀번호 확인 *" name="confirm" placeholder="비밀번호를 다시 입력해 주세요" />
        <label className="signup-field">비밀번호 확인 질문 *
          <select name="securityQuestion" required>
            {['기억에 남는 추억의 장소는?', '가장 좋아하는 음식은?', '가장 기억에 남는 선물은?'].map(q => <option key={q}>{q}</option>)}
          </select>
        </label>
        <Field label="비밀번호 확인 답변 *" name="securityAnswer" placeholder="답변을 입력해 주세요" autoComplete="off" required />
        <Field label="이름 *" name="name" autoComplete="name" placeholder="이름을 입력해 주세요" maxLength={80} required />
        <div className="signup-field">
          <span>주소 *</span>
          <div className="signup-address">
            <input id="signup-postcode" name="postcode" aria-label="우편번호" placeholder="우편번호" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} required />
            <Action kind="primary" onClick={() => { setAddressMessage(true); document.getElementById('signup-postcode')?.focus() }}>주소검색</Action>
          </div>
          {addressMessage && <small role="status">주소 검색 서비스가 연결되지 않았습니다. 우편번호와 주소를 직접 입력해 주세요.</small>}
          <input id="signup-address" name="address" aria-label="기본주소" placeholder="기본주소" autoComplete="address-line1" required />
          <input name="detail" aria-label="나머지 주소" placeholder="나머지 주소" autoComplete="address-line2" />
        </div>
        <SignupPhone name="landline" label="일반전화 *" />
        <SignupPhone name="mobile" label="휴대전화 *" mobile />
        <Field label="이메일 *" name="email" type="email" autoComplete="email" placeholder="example@email.com" required />
      </section>
      <section className="signup-section" aria-labelledby="signup-extra">
        <h2 id="signup-extra">추가정보 <span>(선택)</span></h2>
        <div className="signup-field"><span>성별</span><div className="signup-radio">
          <label><input type="radio" name="gender" value="male" />남자</label>
          <label><input type="radio" name="gender" value="female" />여자</label>
        </div></div>
        <SignupDate name="birthday" label="생년월일" calendar />
        <SignupDate name="anniversary" label="결혼기념일" />
        <SignupDate name="spouseBirthday" label="배우자생일" />
        <label className="signup-field">지역
          <select name="region" defaultValue=""><option value="">선택</option>{['서울','경기','인천','강원','충북','충남','대전','세종','전북','전남','광주','경북','경남','대구','울산','부산','제주','기타'].map(region => <option key={region}>{region}</option>)}</select>
        </label>
        <Field label="추천인 아이디" name="referrer" placeholder="추천인 아이디를 입력해 주세요" />
      </section>
      <section className="signup-agreements" aria-label="약관 동의">
        <Check checked={allAgreed} onChange={e => setAgreements(Object.fromEntries(signupAgreements.map(([key]) => [key, e.target.checked])))}>전체 동의</Check>
        <p>이용약관 및 개인정보 수집·이용, 쇼핑정보 수신(선택)에 모두 동의합니다.</p>
        {signupAgreements.map(([key, label, to]) => <div className="signup-agreement" key={key}>
          <Check checked={!!agreements[key]} required={key === 'terms' || key === 'privacy'} onChange={e => setAgreements(prev => ({ ...prev, [key]: e.target.checked }))}>{label}</Check>
          {to ? <Link to={to} target="_blank" rel="noopener noreferrer">내용보기</Link> : <button type="button" onClick={() => setAgreementDetail(agreementDetail === key ? null : key)}>내용보기</button>}
          {agreementDetail === key && <p>{key === 'sms' ? 'SMS' : '이메일'}을 통한 쇼핑정보 수신은 선택 사항이며 동의하지 않아도 가입할 수 있습니다.</p>}
        </div>)}
      </section>
      <FormMessage message={message} />
      <Action type="submit" kind="primary" disabled={busy || !ready}>회원가입</Action>
    </form>
    <Link className="account-auth__back" to="/login" state={state}>로그인으로 돌아가기</Link>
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
    <nav className="account-auth__tabs" aria-label="계정 메뉴">
      <Link to="/login">로그인</Link><Link to="/guest-order" aria-current="page">비회원 배송조회</Link>
    </nav>
    <form onSubmit={submit}>
      <input aria-label="주문자명" name="name" placeholder="주문자명" required />
      <input aria-label="주문번호" name="number" placeholder={'주문번호 (하이픈 "-" 포함)'} required />
      <input aria-label="비회원주문 비밀번호" name="password" type="password" autoComplete="off" placeholder="비회원주문 비밀번호" required />
      <Action type="submit" kind="primary">비회원 배송조회</Action>
    </form>
    <Action className="guest-signup" to="/signup">회원가입</Action>
    <p className="guest-hint">• 비회원의 경우, 주문시의 주문번호로 주문조회가 가능합니다.</p>
    {result && <div className="account-panel account-guest-result" role="status">
      <strong>{result.status}</strong><p>{result.id}</p><p>{result.product.name} · {money(result.product.price)}</p>
    </div>}
    <FormMessage message={message} />
  </AuthPage>
}
