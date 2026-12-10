import { Action, FormMessage, Page, OrderProduct, SummaryBar } from './ui'
import { Link, useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { money } from '../../service/sampleData'
import { availableRegisteredCoupons, welcomeCouponsLeft } from '../../service/coupons'
import { pointsSummary } from '../../service/points'

export function DashboardPage() {
  const { state } = useLocation()
  const { user, wishlist, orders } = useAccount()
  const order = orders[0]
  const availableCoupons = welcomeCouponsLeft(orders) + availableRegisteredCoupons(user?.uid, orders).length
  const points = pointsSummary(orders)
  const availablePoints = points.balance
  const total = orders.reduce((sum, item) => sum + (item.total ?? item.product.price), 0)
  const statuses = [
    ['입금 전', orders.filter(item => item.status === '입금 전').length], ['결제 완료', orders.filter(item => item.status === '결제 완료').length], ['배송 준비 중', 0],
    ['배송 중', orders.filter(item => item.status === '배송 중').length],
    ['배송 완료', orders.filter(item => item.status === '배송 완료').length],
  ]
  return (
    <Page title="마이페이지" dashboard>
      <FormMessage message={state?.profileIncomplete ? { text: '가입되었습니다. 회원정보 수정에서 이름을 저장해 주세요.' } : null} />
      <div className="account-dashboard">
        <SummaryBar items={[
          { label: '쿠폰', value: availableCoupons + '장', to: '/mypage/benefits' },
          { label: '적립금', value: money(availablePoints), to: '/mypage/benefits' },
          { label: '찜한 상품', value: wishlist.length + '개', to: '/wishlist' },
        ]} />
        <section className="account-dashboard__status">
          <div className="dashboard-heading"><h2>주문 현황</h2><span>최근 3개월 기준</span></div>
          <div className="dashboard-status-grid">
            {statuses.map(([label, count]) => <Link key={label} to="/mypage/orders">{label} {count}</Link>)}
          </div>
          <div className="dashboard-request-grid">
            {['취소', '교환', '반품'].map(label => <Link key={label} to="/mypage/requests">{label} {orders.filter(order => order.request?.type === label || (label === '취소' && order.cancelled)).length}</Link>)}
          </div>
        </section>
        <section className="account-recent">
          <h2>최근 주문</h2>
          {order ? (
            <>
              <p className="account-description">{order.date} · 주문번호 {order.id}</p>
              <OrderProduct order={order} summary>
                <Action to={`/mypage/orders/${order.id}`}>주문 상세</Action>
              </OrderProduct>
            </>
          ) : (
            <p className="account-empty">최근 주문 내역이 없습니다.</p>
          )}
        </section>
        <section className="account-recent dashboard-points">
          <h2>적립금 · 예치금</h2>
          <div className="dashboard-info-grid">
            { [['가용 적립금',money(availablePoints)], ['총적립금',money(points.earned)], ['사용 적립금',money(points.used)], ['예치금 잔액','— 원']].map(([label,value]) => <Link key={label} to="/mypage/benefits"><span>{label}</span><strong>{value}</strong></Link>) }
          </div>
          <p>적립금은 상품 구매에 쓸 수 있으며 현금 환불은 제공되지 않습니다.</p>
          <p>주문 취소 등으로 생긴 환불금은 예치금으로 받을 수 있습니다.</p>
        </section>
        <div className="dashboard-more">
          <section className="account-recent">
            <h2>주문 내역 조회</h2>
            <div className="dashboard-info-grid three">
              <Link to="/mypage/orders"><span>총 주문금액</span><strong>{money(total)}</strong></Link>
              <Link to="/mypage/orders"><span>총 주문 횟수</span><strong>{orders.length}회</strong></Link>
              <Link to="/guest-order"><strong>비회원 주문 조회</strong><span>주문번호와 주문 시 설정한 비밀번호로 조회할 수 있습니다.</span></Link>
            </div>
          </section>
          <section className="account-recent">
            <h2>상담 · 배송지 관리</h2>
            <div className="dashboard-info-grid two">
              <Link to="/mypage/posts"><strong>1:1 맞춤상담</strong><span>문의한 내용과 답변을 확인하세요.</span></Link>
              <Link to="/mypage/addresses"><strong>배송 주소록 관리</strong><span>자주 사용하는 배송지를 등록하고 수정하세요.</span></Link>
            </div>
          </section>
        </div>
      </div>
    </Page>
  )
}
