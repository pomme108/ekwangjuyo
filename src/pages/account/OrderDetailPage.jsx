import { useParams } from 'react-router-dom'
import { money, orders } from '../../service/sampleData'
import { Action, Page } from './ui'
import { OrderProduct, RequestActions } from './OrderComponents'
import { orderCrumbs, requestsPath } from './accountUtils'

export function OrderDetailPage() {
  const { orderId } = useParams()
  const order = orders.find((entry) => entry.id === orderId)
  return (
    <Page title="주문 상세" description="주문 상품, 배송지와 결제 내역을 확인하세요." crumbs={orderCrumbs}>
      <section className="account-inset account-detail account-order-detail">
        <div className="account-section-heading account-section-heading--line">
          <div>
            <h2>{order ? '주문 상품' : '주문을 찾을 수 없습니다.'}</h2>
            {order && (
              <p className="account-description">
                주문번호 {order.id} · {order.date}
              </p>
            )}
          </div>
          <Action to="/mypage/orders">주문 목록</Action>
        </div>
        {order && (
          <>
            <section className="account-panel">
              <OrderProduct order={order}>
                <span className="account-tag">{order.status}</span>
              </OrderProduct>
            </section>
            <div className="account-columns">
              <section className="account-panel">
                <h2>배송 정보</h2>
                <dl>
                  <div>
                    <dt>받는 분</dt>
                    <dd>박민수 · 010-••••-1234</dd>
                  </div>
                  <div>
                    <dt>배송지</dt>
                    <dd>서울특별시 서초구 · 기본 배송지</dd>
                  </div>
                  <div>
                    <dt>상태</dt>
                    <dd>{order.status}</dd>
                  </div>
                </dl>
              </section>
              <section className="account-panel">
                <h2>결제 내역</h2>
                <dl>
                  <div>
                    <dt>상품 금액</dt>
                    <dd>{money(order.product.price)}</dd>
                  </div>
                  <div>
                    <dt>배송비</dt>
                    <dd>무료</dd>
                  </div>
                  <div>
                    <dt>결제 금액</dt>
                    <dd>{money(order.product.price)}</dd>
                  </div>
                </dl>
              </section>
            </div>
            <div className="account-actions account-order-detail__actions">
              <RequestActions order={order} />
              <Action to={requestsPath}>신청 내역</Action>
            </div>
          </>
        )}
      </section>
    </Page>
  )
}
