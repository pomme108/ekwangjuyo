import { useSearchParams, useOutletContext } from 'react-router-dom'
import { orders } from '../../service/sampleData'
import { Action, Page } from './ui'
import { OrderProduct, RequestActions, OrderHistoryTabs } from './OrderComponents'
import { orderCrumbs, requestOptions, requestLabels, requestsPath } from './accountUtils'

function RequestForm({ order, type, onRequest }) {
  return (
    <Page
      title={requestLabels[type]}
      description="대상 주문을 확인하고 신청 사유를 입력해 주세요."
      crumbs={[...orderCrumbs, [requestsPath, '반품·배송취소·교환 신청']]}
    >
      <OrderHistoryTabs requests />
      <form
        className="account-inset account-detail account-request-form"
        onSubmit={(event) => {
          event.preventDefault()
          const reason = new FormData(event.currentTarget).get('reason').trim()
          if (reason) onRequest(order, type, reason)
        }}
      >
        <section className="account-panel">
          <h2>신청 대상 주문</h2>
          <p className="account-description">
            주문번호 {order.id} · {order.date}
          </p>
          <OrderProduct order={order}>
            <span className="account-tag">{order.status}</span>
          </OrderProduct>
        </section>
        <label className="account-field">
          신청 사유
          <textarea
            name="reason"
            placeholder="신청 사유를 입력해 주세요."
            rows={4}
            maxLength={300}
            required
            onChange={(event) =>
              event.target.setCustomValidity(event.target.value.trim() ? '' : '신청 사유를 입력해 주세요.')
            }
          />
        </label>
        <div className="account-actions">
          <Action to={requestsPath}>신청 목록</Action>
          <Action type="submit" kind="primary">
            {requestLabels[type]} 접수
          </Action>
        </div>
      </form>
    </Page>
  )
}

export function RequestsPage() {
  const { requests, onRequest } = useOutletContext()
  const [query] = useSearchParams()
  const order = orders.find((x) => x.id === query.get('order'))
  const type = query.get('type')
  if (order && requestOptions[order.status]?.some(([option]) => option === type)) {
    return <RequestForm key={order.id + type} order={order} type={type} onRequest={onRequest} />
  }
  return (
    <Page
      title="반품·배송취소·교환 신청"
      description="신청할 상품을 선택하거나 접수 내역을 확인하세요."
      crumbs={orderCrumbs}
    >
      <OrderHistoryTabs requests />
      <section className="account-inset account-detail">
        <section className="account-request-entries" aria-label="신청 가능 주문">
          <h2>신청 가능 주문</h2>
          {orders
            .filter((order) => requestOptions[order.status])
            .map((order) => (
              <OrderProduct key={order.id} order={order} summary>
                <div className="account-actions">
                  <RequestActions order={order} />
                </div>
              </OrderProduct>
            ))}
        </section>
        <div className="account-section-heading account-section-heading--line">
          <h2>요청 내역</h2>
          <span className="account-description">전체 {requests.length}건</span>
        </div>
        {requests.map(({ id, order, type, status, reason }) => (
          <div key={id} className="account-panel account-request">
            <OrderProduct order={order}>
              <span className="account-tag">{status}</span>
            </OrderProduct>
            <div className="account-request__receipt">
              <strong>{status}</strong>
              {reason && <p>신청 사유 · {reason}</p>}
              <p>
                {type === '교환'
                  ? '상품을 확인한 뒤 교환 방법을 안내해 드립니다.'
                  : '요청 내용을 확인한 뒤 안내해 드립니다.'}
              </p>
            </div>
          </div>
        ))}
        <Action to="/mypage/orders">주문·배송 조회로 돌아가기</Action>
      </section>
    </Page>
  )
}
