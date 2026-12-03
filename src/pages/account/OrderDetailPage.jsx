import { Page, OrderProduct, orderCrumbs } from './ui'
import { RequestActions } from './AccountPopup'
import { Link, useParams } from 'react-router-dom'
import { money, orders } from '../../service/sampleData'

export function OrderDetailPage() {
  const { orderId } = useParams()
  const order = orders.find(entry => entry.id === orderId)
  return (
    <Page title="주문 상세" crumbs={orderCrumbs} revised>
      <section className="account-inset account-detail account-order-detail">
        <div className="order-detail-heading">
          <h2>{order ? '주문 상품 · ' + order.id : '주문을 찾을 수 없습니다.'}</h2>
          {order && <span className="order-status">{order.status}</span>}
        </div>
        {order && <>
          <section className="account-panel order-detail-product">
            <OrderProduct order={order} links={<RequestActions order={order} />} />
          </section>
          <div className="account-columns">
            <section className="account-panel">
              <h2>배송 정보</h2>
              <p>박민수 · 010-••••-1234</p>
              <p>서울특별시 서초구 · 기본 배송지</p>
              <p>{order.status === '배송 중' ? '상품 배송 중' : order.status}</p>
            </section>
            <section className="account-panel">
              <h2>결제 내역</h2>
              <p>상품 {money(order.product.price)} · 배송비 무료</p>
              <strong>결제 금액 {money(order.product.price)}</strong>
            </section>
          </div>
        </>}
        <Link className="order-list-link" to="/mypage/orders">주문 목록 →</Link>
      </section>
    </Page>
  )
}
