import { OrderHistoryTabs } from './AccountSubTabs'
import { Action, Page, OrderProduct, Pagination, myCrumbs, cancelLike, hasOrderReview } from './ui'
import { RequestActions } from './AccountPopup'
import { useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { productIdOf } from '../../service/accountProducts'

export function OrdersPage() {
  const { orders, posts } = useAccount()
  const { state } = useLocation()
  const [months, setMonths] = useState(3)
  const [page, setPage] = useState(1)
  const listRef = useRef(null)
  const exampleNow = new Date()
  const cutoff = new Date(exampleNow.getFullYear(), exampleNow.getMonth() - months, exampleNow.getDate())
  const visible = orders.filter((order) => new Date(order.date.replaceAll('.', '-') + 'T00:00:00') >= cutoff)
  // 주문이 8건을 넘으면 페이지로 나눔 (최근 본 상품과 같은 페이지 버튼)
  const pageSize = 8
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageOrders = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  function changePage(next) {
    setPage(next)
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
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
              onClick={() => { setMonths(value); setPage(1) }}
            >
              {label}
            </Action>
          ))}
        </div>
        {!visible.length && <p className="account-empty">조회 기간 내 주문 내역이 없습니다.</p>}
        <ul className="account-orders" ref={listRef}>
          {pageOrders.map((order) => {
            const reviewed = hasOrderReview(posts, order.id, order.product.id)
            const reviewDisabled = reviewed || cancelLike(order)
            const reviewPath = '/mypage/posts?' + new URLSearchParams({
              write: productIdOf(order.product.id), order: order.id, item: String(order.product.id),
            })
            return <li key={order.id}>
              <p className="order-list-heading">
                <span className="order-reference">{order.date} · 주문번호 <span className="order-id">{order.id}</span></span><span className={'order-status' + (cancelLike(order) ? ' order-status--cancel' : '')}>{order.status}</span>
              </p>
              <OrderProduct order={order} links={<RequestActions order={order} />}>
                <Action to={reviewDisabled ? undefined : reviewPath} disabled={reviewDisabled}
                  title={reviewed ? '이미 리뷰를 작성한 상품입니다.' : undefined}>리뷰쓰기</Action>
                <Action kind="primary" to={'/mypage/orders/' + order.id}>주문상세</Action>
              </OrderProduct>
            </li>
          })}
        </ul>
        <Pagination page={currentPage} pageCount={pageCount} onChange={changePage} label="주문 내역" />
      </section>
    </Page>
  )
}
