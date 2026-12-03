import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Action, FormMessage } from './ui'
import { money, orders } from '../../service/sampleData'
import { AuthPage } from './AuthLayout'

export function GuestOrderPage() {
  const [result, setResult] = useState(null)
  const [message, setMessage] = useState(null)

  function submit(event) {
    event.preventDefault()
    const { name, number, password } = Object.fromEntries(new FormData(event.currentTarget))
    const found =
      name.trim() === '박민수' && number.trim() === orders[0].id && password === 'demo2026' ? orders[0] : null
    setResult(found)
    setMessage(found ? null : { error: true, text: '일치하는 예시 주문이 없습니다. 입력값을 확인해 주세요.' })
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
        <input aria-label="주문번호" name="number" placeholder={'주문번호 (하이픈 "-" 포함)'} required />
        <input
          aria-label="비회원주문 비밀번호"
          name="password"
          type="password"
          autoComplete="off"
          placeholder="비회원주문 비밀번호"
          required
        />
        <Action type="submit" kind="primary">
          비회원 배송조회
        </Action>
      </form>
      <Action className="guest-signup" to="/signup">
        회원가입
      </Action>
      <p className="guest-hint">• 비회원의 경우, 주문시의 주문번호로 주문조회가 가능합니다.</p>
      {result && (
        <div className="account-panel account-guest-result" role="status">
          <strong>{result.status}</strong>
          <p>{result.id}</p>
          <p>
            {result.product.name} · {money(result.product.price)}
          </p>
        </div>
      )}
      <FormMessage message={message} />
    </AuthPage>
  )
}
