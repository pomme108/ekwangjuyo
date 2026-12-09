import { OrderHistoryTabs } from './AccountSubTabs'
import { Action, Page, OrderProduct, myCrumbs, cancelLike } from './ui'
import { RequestActions } from './AccountPopup'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext'

export function OrdersPage() {
  const { orders } = useAccount()
  const { state } = useLocation()
  const [months, setMonths] = useState(3)
  const exampleNow = new Date()
  const cutoff = new Date(exampleNow.getFullYear(), exampleNow.getMonth() - months, exampleNow.getDate())
  const visible = orders.filter((order) => new Date(order.date.replaceAll('.', '-') + 'T00:00:00') >= cutoff)
  return (
    <Page title="주문·배송 조회" crumbs={myCrumbs}>
      <OrderHistoryTabs />
      {state?.orderCompleted && <p className="account-message" role="status">주문이 접수되었습니다. 주문번호 {state.orderCompleted}</p>}
      <section className="account-inset account-order-history">
        <div className="account-section-heading">
          <h2>최근 주문 {visible.length}건</h2>
        </div>
        <div className="account-actions account-period" aria-label="조회 기간">
          {[
            [3, '최근 3개월'],
            [6, '최근 6개월'],
            [12, '최근 1년'],
          ].map(([value, label]) => (
            <Action
              key={value}
              kind={months === value ? 'primary' : ''}
              aria-pressed={months === value}
              onClick={() => setMonths(value)}
            >
              {label}
            </Action>
          ))}
        </div>
        {!visible.length && <p className="account-empty">조회 기간 내 주문 내역이 없습니다.</p>}
        <ul className="account-orders">
          {visible.map((order) => (
            <li key={order.id}>
              <p className="order-list-heading">
                <span className="order-reference">{order.date} · 주문번호 <span className="order-id">{order.id}</span></span><span className={'order-status' + (cancelLike(order) ? ' order-status--cancel' : '')}>{order.status}</span>
              </p>
              <OrderProduct order={order} links={<RequestActions order={order} />}>
                <Action kind="primary" to={`/mypage/orders/${order.id}`}>주문상세</Action>
              </OrderProduct>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  )
}
