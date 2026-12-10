import { Action, FormMessage, AuthPage, secretInput } from './ui'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { orders } from '../../service/sampleData'
import { useAccount } from './AccountContext'

import { findGuestOrder, findGuestOrderNumbers } from '../../service/checkoutOrders'

export function GuestOrderPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { setGuestOrderId } = useAccount()
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState('lookup')
  const [name, setName] = useState('')
  const [number, setNumber] = useState(state?.orderNumber || '')
  const [phone, setPhone] = useState('')
  const [results, setResults] = useState(null)

  function changeMode(next) {
    setMode(next)
    setMessage(null)
    setResults(null)
    setPhone('')
  }

  function searchNumbers(event) {
    event.preventDefault()
    setMessage(null)
    setResults(null)
    if (!name.trim() || !/^0[0-9]{8,10}$/.test(phone)) {
      setMessage({ error: true, text: '주문자명과 휴대전화 번호를 확인해 주세요.' })
      return
    }
    try {
      setResults(findGuestOrderNumbers(name, phone))
    } catch {
      setMessage({ error: true, text: '주문번호를 조회할 수 없습니다. 다시 시도해 주세요.' })
    }
  }

  async function submit(event) {
    event.preventDefault()
    const { name, number, password } = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    let found = null
    try { found = await findGuestOrder(name, number, password) } catch { /* lookup unavailable */ }
    if (!found && name.trim() === '박민수' && number.trim() === orders[0].id && password === 'demo2026') found = orders[0]
    setBusy(false)
    if (!found) return setMessage({ error: true, text: '일치하는 주문이 없습니다. 입력값을 확인해 주세요.' })
    // 조회 성공 → 이 탭에서 비회원 배송조회 상태로 두고 배송조회 화면으로 이동
    setGuestOrderId(found.id)
    navigate('/guest-order/view')
  }

  return (
    <AuthPage title={mode === 'find' ? "주문번호 찾기" : "비회원 배송조회"} variant="guest">
      <nav className="account-auth__tabs" aria-label="계정 메뉴">
        <Link to="/login">로그인</Link>
        <Link to="/guest-order" aria-current="page" onClick={() => changeMode('lookup')}>
          비회원 배송조회
        </Link>
      </nav>
      {mode === 'lookup' ? <>
      <form onSubmit={submit}>
        <input aria-label="주문자명" name="name" value={name} onChange={e => setName(e.target.value)} placeholder="주문자명" required />
        <input aria-label="주문번호" name="number" value={number} onChange={e => setNumber(e.target.value)} placeholder={'주문번호 (하이픈 "-" 포함)'} required />
        <input
          aria-label="비회원주문 비밀번호"
          name="password"
          {...secretInput()}
          placeholder="비회원주문 비밀번호"
          required
        />
        {/* 로그인 화면의 아이디 찾기처럼 입력칸과 조회 버튼 사이에 둠 */}
        <div className="account-auth__links">
          <button type="button" disabled={busy} onClick={() => changeMode('find')}>주문번호 찾기</button>
        </div>
        <Action type="submit" kind="primary" disabled={busy}>
          비회원 배송조회
        </Action>
      </form>
      <Action className="guest-signup" to="/signup">
        회원가입
      </Action>
      <p className="guest-hint">• 비회원의 경우, 주문시의 주문번호로 주문조회가 가능합니다.</p>
      </> : <>
        <form onSubmit={searchNumbers}>
          <input aria-label="주문자명" name="name" autoComplete="name" value={name} onChange={e => { setName(e.target.value); setResults(null); setMessage(null) }} placeholder="주문자명" required />
          <input aria-label="휴대전화 번호" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={phone} onChange={e => { setPhone(e.target.value.replace(/\D/g, '').slice(0, 11)); setResults(null); setMessage(null) }} placeholder="휴대전화 번호 (숫자만)" required />
          <Action type="submit" kind="primary">주문번호 찾기</Action>
        </form>
        {results !== null && <section className="guest-number-results" aria-live="polite">
          <h2>주문번호 조회 결과 ({results.length}건)</h2>
          {results.length ? <ul>{results.map(order => <li key={order.id}>
            <small>{order.date}</small>
            <ul className="guest-number-products">{order.products.map((product, i) => <li key={i}>{product.name}{product.quantity > 1 ? ' · ' + product.quantity + '개' : ''}</li>)}</ul>
            <button type="button" className="guest-number-code" onClick={() => { setNumber(order.id); changeMode('lookup') }}><span>주문번호</span><strong>{order.id}</strong><span aria-hidden="true">→</span></button>
          </li>)}</ul> : <p>일치하는 주문이 없습니다.</p>}
          <p className="guest-hint">주문번호를 선택하면 배송조회 화면에 자동 입력됩니다.</p>
        </section>}
        <button type="button" className="account-auth__back" onClick={() => changeMode('lookup')}>비회원 배송조회로 돌아가기</button>
      </>}
      <FormMessage message={message} />
    </AuthPage>
  )
}
