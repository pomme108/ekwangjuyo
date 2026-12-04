import { OrderHistoryTabs } from './AccountSubTabs'
import { Action, Page, OrderProduct, orderCrumbs, requestOptions, requestLabels, requestsPath } from './ui'
import { useSearchParams, useOutletContext } from 'react-router-dom'
import { useAccount } from './AccountContext'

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
  const { orders } = useAccount()
  const { requests, onRequest } = useOutletContext()
  const [query] = useSearchParams()
  const order = orders.find((x) => x.id === query.get('order'))
  const type = query.get('type')
  if (order && requestOptions[order.status]?.some(([option]) => option === type)) {
    return <RequestForm key={order.id + type} order={order} type={type} onRequest={onRequest} />
  }
  return (
    <Page
      title="취소·교환·반품 요청 내역"
      crumbs={orderCrumbs}
     
    >
      <OrderHistoryTabs requests />
      <section className="account-inset account-detail account-request-list">
        <div className="account-section-heading account-section-heading--line">
          <h2>요청 내역</h2>
          <span className="account-description">전체 {requests.length}건</span>
        </div>
        {requests.map(({ id, order, type, status, reason }) => (
          <div key={id} className="account-panel account-request">
            <OrderProduct order={order} caption={id === 'sample' ? '접수일 2026.11.24' : undefined}>
              <span className="request-status">{id === 'sample' ? '교환 검토 중' : status}</span>
            </OrderProduct>
            <div className="account-request__receipt">
              <strong>{id === 'sample' ? '교환 요청 접수' : status}</strong>
              {reason && <p>신청 사유 · {reason}</p>}
              <p>{type === '교환' ? '상품을 확인한 뒤 교환 방법을 안내해 드립니다.' : '요청 내용을 확인한 뒤 안내해 드립니다.'}</p>
            </div>
          </div>
        ))}
        {!requests.length && <p className="account-empty">접수된 요청이 없습니다.</p>}
        {orders.filter(order => order.status === '배송 중').slice(0,1).map(order =>
          <Action key={order.id} className="request-cancel-link" to={requestsPath + '?' + new URLSearchParams({order:order.id,type:'취소'})}>배송취소 신청</Action>
        )}
      </section>
    </Page>
  )
}
