import { Page, OrderProduct, orderCrumbs, requestOptions } from './ui'
import { RequestActions } from './AccountPopup'
import { Link, useParams } from 'react-router-dom'
import { money } from '../../service/sampleData'
import { useAccount } from './AccountContext'
import { displayPhone } from './MemberFields'

export function OrderDetailPage() {
  const { orders } = useAccount()
  const { orderId } = useParams()
  const order = orders.find(entry => entry.id === orderId)
  return (
    <Page title="주문 상세" crumbs={orderCrumbs}>
      <section className="account-inset account-detail account-order-detail">
        <div className="order-detail-heading">
          <h2>{order ? <>주문 상품 · <span className="order-id">{order.id}</span></> : '주문을 찾을 수 없습니다.'}</h2>
          {order && <span className={'order-status' + (order.cancelled ? ' order-status--cancel' : '')}>{order.status}</span>}
        </div>
        {order && <>
          <section className="account-panel order-detail-product">
            <OrderProduct order={order} />
          </section>
          {/* 주문 상태에 맞는 요청 버튼: 입금 전·결제 완료 → 주문취소 / 배송 중 → 배송취소·교환 / 배송 완료 → 반품·교환 */}
          {requestOptions[order.status] && (
            <div className="account-actions account-order-detail__actions" aria-label="주문 요청">
              <RequestActions order={order} />
            </div>
          )}
          {order.cancelled && <p className="account-message" role="status">{order.cancelledAt} 주문취소를 접수했습니다. 취소가 완료되면 결제 금액이 환불됩니다.</p>}
          <div className="account-columns">
            <section className="account-panel">
              <h2>배송 정보</h2>
              <p>{order.shipping ? order.shipping.recipient + " · " + displayPhone(order.shipping.phone) : "박민수 · 010-••••-1234"}</p>
              <p>{order.shipping ? order.shipping.address + " " + order.shipping.detail : "서울특별시 서초구 · 기본 배송지"}</p>
              <p>{order.status === '배송 중' ? '상품 배송 중' : order.status}</p>
            </section>
            <section className="account-panel">
              <h2>결제 내역</h2>
              <p>상품 {money(order.subtotal ?? order.product.price)} · 배송비 {money(order.deliveryFee ?? 0)}</p>
              {order.discount > 0 && <p>쿠폰 할인 −{money(order.discount)}</p>}
              {order.points > 0 && <p>적립금 사용 −{money(order.points)}</p>}
              <strong>결제 금액 {money(order.total ?? order.product.price)}</strong>
            </section>
          </div>
        </>}
        <Link className="order-list-link" to="/mypage/orders">주문 목록 →</Link>
      </section>
    </Page>
  )
}
