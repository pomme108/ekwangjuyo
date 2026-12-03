import { Page } from './ui'
import { myCrumbs } from './accountUtils'

export function BenefitsPage() {
  return (
    <Page title="쿠폰·적립금" description="보유 쿠폰과 적립금 사용 내역을 확인하세요." crumbs={myCrumbs}>
      <div className="account-inset account-benefits">
        <div className="account-columns">
          <div className="account-benefit">
            보유 쿠폰<strong>2장</strong>
          </div>
          <div className="account-benefit">
            사용 가능 적립금<strong>3,200원</strong>
          </div>
        </div>
        <section>
          <h2>쿠폰</h2>
          <div className="account-coupon">
            <strong>신규 회원 5% 할인</strong>
            <span>사용 가능</span>
            <p>사용 기한 2026.12.31 · 3만원 이상 주문 시</p>
          </div>
        </section>
        <section>
          <h2>적립금 내역</h2>
          <ul className="account-points">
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
