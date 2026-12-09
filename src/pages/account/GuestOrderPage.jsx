import { Action, FormMessage, AuthPage, secretInput } from './ui'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { orders } from '../../service/sampleData'
import { useAccount } from './AccountContext'

import { findGuestOrder } from '../../service/checkoutOrders'

export function GuestOrderPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { setGuestOrderId } = useAccount()
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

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
    <AuthPage title="비회원 배송조회" variant="guest">
      <nav className="account-auth__tabs" aria-label="계정 메뉴">
        <Link to="/login">로그인</Link>
        <Link to="/guest-order" aria-current="page">
          비회원 배송조회
        </Link>
      </nav>
      <form onSubmit={submit}>
        <input aria-label="주문자명" name="name" placeholder="주문자명" required />
        <input aria-label="주문번호" name="number" defaultValue={state?.orderNumber || ""} placeholder={'주문번호 (하이픈 "-" 포함)'} required />
        <input
          aria-label="비회원주문 비밀번호"
          name="password"
          {...secretInput()}
          placeholder="비회원주문 비밀번호"
          required
        />
        <Action type="submit" kind="primary" disabled={busy}>
          비회원 배송조회
        </Action>
      </form>
      <Action className="guest-signup" to="/signup">
        회원가입
      </Action>
      <p className="guest-hint">• 비회원의 경우, 주문시의 주문번호로 주문조회가 가능합니다.</p>
      <FormMessage message={message} />
    </AuthPage>
  )
}
