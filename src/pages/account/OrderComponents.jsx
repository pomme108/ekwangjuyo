import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AccountPopup } from './AccountPopup'
import { money } from '../../service/sampleData'
import { Action, ProductPhoto } from './ui'
import { requestOptions, requestLabels, requestsPath } from './accountUtils'

export function OrderProduct({ order, summary, children }) {
  return (
    <div className="account-order-product">
      <ProductPhoto product={order.product} />
      <div>
        <strong>{order.product.name}</strong>
        <p>
          {summary ? order.status : '수량 1'} · {money(order.product.price)}
        </p>
      </div>
      {children && <div className="account-order-product__actions">{children}</div>}
    </div>
  )
}

export function RequestActions({ order }) {
  const [pending, setPending] = useState(null)
  const dialog = useRef(null)
  const navigate = useNavigate()
  return (
    <>
      {(requestOptions[order.status] ?? []).map(([type, label]) => (
        <Action
          key={type}
          aria-haspopup="dialog"
          onClick={() => {
            setPending(type)
            dialog.current.showModal()
          }}
        >
          {label}
        </Action>
      ))}
      <AccountPopup
        dialogRef={dialog}
        title={pending && `${requestLabels[pending]} 화면으로 이동하시겠습니까?`}
        description={order.product.name}
        onConfirm={() =>
          navigate(requestsPath + '?' + new URLSearchParams({ order: order.id, type: pending }))
        }
      />
    </>
  )
}

export function OrderHistoryTabs({ requests = false }) {
  return (
    <nav className="account-order-tabs" aria-label="주문 내역 보기">
      <Link to="/mypage/orders" aria-current={!requests ? 'page' : undefined}>
        주문내역조회
      </Link>
      <Link to={requestsPath} aria-current={requests ? 'page' : undefined}>
        취소·반품·교환 내역
      </Link>
    </nav>
  )
}
