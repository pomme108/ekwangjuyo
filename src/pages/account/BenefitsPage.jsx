import { Action, Page, myCrumbs } from './ui'
import { useState } from 'react'
import { useAccount } from './AccountContext'
import { money } from '../../service/sampleData'

export function BenefitsPage() {
  const { orders } = useAccount()
  const usedCoupons = orders.filter(o => o.demo && o.discount > 0).length
  const points = Math.max(0, 3200 - orders.reduce((sum, o) => sum + (o.points || 0), 0))
  const [message, setMessage] = useState('')
  return (
    <Page title="쿠폰·적립금" crumbs={myCrumbs}>
      <div className="account-inset account-benefits">
        <section className="account-coupon-register">
          <h2>쿠폰등록</h2>
          <form onSubmit={(event) => { event.preventDefault(); setMessage('등록 가능한 쿠폰인지 확인할 수 없습니다.') }}>
            <input aria-label="쿠폰번호" required minLength={10} maxLength={35} pattern="[a-zA-Z0-9]+" />
            <Action type="submit" kind="primary">쿠폰등록</Action>
          </form>
          <p role="status">{message || '반드시 쇼핑몰에서 발행한 쿠폰번호만 입력해주세요. (10~35자 일련번호 "-" 제외)'}</p>
        </section>
        <div className="account-columns">
          <div className="account-benefit">
            보유 쿠폰<strong>{Math.max(0, 2 - usedCoupons)}장</strong>
          </div>
          <div className="account-benefit">
            사용 가능 적립금<strong>{money(points)}</strong>
          </div>
        </div>
        <section>
          <h2>쿠폰</h2>
          <div className="account-coupon">
            <strong>신규 회원 5% 할인</strong>
            <span>{usedCoupons >= 1 ? "사용 완료" : "사용 가능"}</span>
            <p>사용 기한 2026.12.31 · 3만원 이상 주문 시</p>
          </div>
          <div className="account-coupon">
            <strong>신규 회원 5% 할인</strong>
            <span>{usedCoupons >= 2 ? "사용 완료" : "사용 가능"}</span>
            <p>사용 기한 2026.12.31 · 3만원 이상 주문 시</p>
          </div>
        </section>
        <section>
          <h2>적립금 내역</h2>
          <ul className="account-points">
            {orders.filter(o => o.points > 0).map(o => <li key={o.id}><span>{o.date} 주문 적립금 사용</span><strong>− {money(o.points)}</strong></li>)}
            <li>
              <span>2026.11.23&nbsp;&nbsp;구매 적립 · 월백 달항아리</span>
              <strong>+ 540원</strong>
            </li>
            <li>
              <span>2026.11.05&nbsp;&nbsp;회원가입 적립</span>
              <strong>+ 2,660원</strong>
            </li>
          </ul>
        </section>
      </div>
    </Page>
  )
}
