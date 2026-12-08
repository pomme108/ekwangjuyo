import { Action, Page, myCrumbs } from './ui'
import { useRef, useState } from 'react'
import { AccountPopup } from './AccountPopup'
import { useAccount } from './AccountContext'
import { money } from '../../service/sampleData'
import { couponUsed, demoCouponCode, loadRegisteredCoupons, registerCoupon, welcomeCouponsLeft } from '../../service/coupons'

export function BenefitsPage() {
  const { user, orders, isDemoUser } = useAccount()
  const usedCoupons = 2 - welcomeCouponsLeft(orders)
  const points = Math.max(0, 3200 - orders.reduce((sum, o) => sum + (o.cancelled ? 0 : o.points || 0), 0))
  const [message, setMessage] = useState(null)
  const [registered, setRegistered] = useState(() => loadRegisteredCoupons(user?.uid))
  const registeredLeft = registered.filter(coupon => !couponUsed(coupon, orders)).length
  const warning = useRef(null)
  const [warningText, setWarningText] = useState('')
  // 쿠폰 목록: 사용 가능한 쿠폰을 먼저, 사용 완료 쿠폰은 아래로
  const coupons = [
    ...registered.map(coupon => ({ key: coupon.id, name: coupon.name, used: couponUsed(coupon, orders), note: `사용 기한 ${coupon.expires} · ${coupon.minimum / 10000}만원 이상 주문 시` })),
    { key: 'welcome-1', name: '신규 회원 5% 할인', used: usedCoupons >= 1, note: '사용 기한 2026.12.31 · 3만원 이상 주문 시' },
    { key: 'welcome-2', name: '신규 회원 5% 할인', used: usedCoupons >= 2, note: '사용 기한 2026.12.31 · 3만원 이상 주문 시' },
  ].sort((a, b) => Number(a.used) - Number(b.used))

  function submitCoupon(event) {
    event.preventDefault()
    const form = event.currentTarget
    const result = registerCoupon(user?.uid, new FormData(form).get('coupon'))
    // 등록이 안 되는 경우(이미 등록됨 · 잘못된 번호)는 잘 보이도록 팝업으로 안내
    if (result.error) {
      setMessage(null)
      setWarningText(result.text)
      warning.current.showModal()
      return
    }
    setMessage(result)
    if (!result.error) {
      setRegistered(loadRegisteredCoupons(user?.uid))
      form.reset()
    }
  }
  return (
    <Page title="쿠폰·적립금" crumbs={myCrumbs}>
      <div className="account-inset account-benefits">
        <section className="account-coupon-register">
          <h2>쿠폰등록</h2>
          <form onSubmit={submitCoupon}>
            <input name="coupon" aria-label="쿠폰번호" defaultValue={isDemoUser ? demoCouponCode : undefined} required minLength={10} maxLength={35} pattern="[a-zA-Z0-9]+" autoComplete="off" />
            <Action type="submit" kind="primary">쿠폰등록</Action>
          </form>
          <p role="status" className={message?.error ? 'account-message--error' : undefined}>{message?.text || '반드시 쇼핑몰에서 발행한 쿠폰번호만 입력해주세요. (10~35자 일련번호 "-" 제외)'}</p>
        </section>
        <div className="account-columns">
          <div className="account-benefit">
            보유 쿠폰<strong>{Math.max(0, 2 - usedCoupons) + registeredLeft}장</strong>
          </div>
          <div className="account-benefit">
            사용 가능 적립금<strong>{money(points)}</strong>
          </div>
        </div>
        <section>
          <h2>쿠폰</h2>
          {coupons.map(coupon => (
            <div className={'account-coupon' + (coupon.used ? ' is-used' : '')} key={coupon.key}>
              <strong>{coupon.name}</strong>
              <span>{coupon.used ? '사용 완료' : '사용 가능'}</span>
              <p>{coupon.note}</p>
            </div>
          ))}
        </section>
        <section>
          <h2>적립금 내역</h2>
          <ul className="account-points">
            {orders.filter(o => o.points > 0 && !o.cancelled).map(o => <li key={o.id}><span>{o.date} 주문 적립금 사용</span><strong>− {money(o.points)}</strong></li>)}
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
      <AccountPopup dialogRef={warning} title="쿠폰을 등록할 수 없습니다" description={warningText} closeLabel="확인" />
    </Page>
  )
}
