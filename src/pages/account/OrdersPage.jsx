import { useState } from 'react'
import { orders } from '../../service/sampleData'
import { Action, Page } from './ui'
import { OrderProduct, RequestActions, OrderHistoryTabs } from './OrderComponents'
import { myCrumbs } from './accountUtils'

export function OrdersPage() {
  const [months, setMonths] = useState(3)
  const exampleNow = new Date(2026, 10, 30)
  const cutoff = new Date(exampleNow.getFullYear(), exampleNow.getMonth() - months, exampleNow.getDate())
  const visible = orders.filter((order) => new Date(order.date.replaceAll('.', '-') + 'T00:00:00') >= cutoff)
  return (
    <Page title="주문·배송 조회" description="주문한 상품과 배송 상태를 확인하세요." crumbs={myCrumbs}>
      <OrderHistoryTabs />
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
        <ul className="account-orders">
          {visible.map((order) => (
            <li key={order.id}>
              <p>
                {order.date} · 주문번호 {order.id}
              </p>
              <OrderProduct order={order}>
                <span className="account-tag">{order.status}</span>
                <div className="account-actions">
                  <RequestActions order={order} />
                  <Action to={`/mypage/orders/${order.id}`}>주문 상세</Action>
                </div>
              </OrderProduct>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  )
}
