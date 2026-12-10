import { Page, ProductPhoto, orderCrumbs, requestOptionsFor, cancelLike, productLink } from './ui'
import { orderItems } from '../../service/checkoutOrders'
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
          {order && <span className={'order-status' + (cancelLike(order) ? ' order-status--cancel' : '')}>{order.status}</span>}
          {/* 주문 상태에 맞는 요청 링크(제목 줄 오른쪽): 입금 전·결제 완료 → 주문취소 / 배송 중 → 배송취소·교환 / 배송 완료 → 반품·교환 (주문 2개월 뒤 반품·교환 숨김) */}
          {order && (requestOptionsFor(order).length > 0 || order.request) && (
            <div className="account-product-links order-detail-heading__links" aria-label="주문 요청">
              <RequestActions order={order} />
            </div>
          )}
        </div>
        {order && <>
          {/* 주문한 상품을 하나씩 모두 보여 줌 · 사진/이름을 누르면 상품 상세로 이동 */}
          <section className="account-panel order-detail-product">
            {orderItems(order).map(({ product, quantity }, index) => {
              const to = productLink(product)
              return (
                <div key={product.id + '-' + index} className="account-order-product order-detail-item">
                  <ProductPhoto product={product} to={to} />
                  <div>
                    <strong>{to ? <Link className="account-product-link" to={to}>{product.name}</Link> : product.name}</strong>
                    {product.option && <small className="account-description">{product.option}</small>}
                    <p>수량 {quantity} · {money(product.price * quantity)}</p>
                  </div>
                </div>
              )
            })}
          </section>
          {order.cancelled && <p className="account-message" role="status">{order.cancelledAt} 주문취소를 접수했습니다. 취소가 완료되면 결제 금액이 환불됩니다.</p>}
          <div className="account-columns">
            <section className="account-panel">
              <h2>배송 정보</h2>
              <p>{order.shipping ? order.shipping.recipient + " · " + displayPhone(order.shipping.phone) : "박민수 · 010-••••-1234"}</p>
              <p>{order.shipping ? order.shipping.address + " " + order.shipping.detail : "서울특별시 서초구 (기본)"}</p>
              <p>{order.status === '배송 중' ? '상품 배송 중' : order.status}</p>
            </section>
            <section className="account-panel">
              <h2>결제 내역</h2>
              <p>상품 {money(order.subtotal ?? order.product.price)} · 배송비 {order.deliveryFee ? money(order.deliveryFee) : "무료"}</p>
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
