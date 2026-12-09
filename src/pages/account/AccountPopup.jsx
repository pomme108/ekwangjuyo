import { useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Action, requestOptions, requestLabels, requestsPath } from './ui'
import { useAccount } from './AccountContext'
import './scss/account-popup.scss'

export function AccountPopup({
  dialogRef,
  title,
  description,
  children,
  onClose,
  onConfirm,
  confirmLabel = '확인',
  confirmKind = 'primary',
  confirmDisabled = false,
  closeLabel,
  className = '',
  validate,
}) {
  const titleId = useId()
  const descriptionId = useId()

  function close() {
    dialogRef.current.close()
  }

  function confirm() {
    // validate가 false를 돌려주면(필수 입력 누락 등) 팝업을 닫지 않음
    if (validate && validate() === false) return
    close()
    onConfirm()
  }

  return (
    <dialog
      ref={dialogRef}
      className={'account-popup' + (className ? ' ' + className : '')}
      onClose={onClose}
      aria-labelledby={titleId}
      aria-describedby={description == null ? undefined : descriptionId}
    >
      <h2 className="account-popup__title" id={titleId}>
        {title}
      </h2>
      {description != null && (
        <p className="account-popup__description" id={descriptionId}>
          {description}
        </p>
      )}
      {children && <div className="account-popup__body">{children}</div>}
      <div className="account-popup__actions">
        <Action autoFocus onClick={close}>
          {closeLabel ?? (onConfirm ? '취소' : '닫기')}
        </Action>
        {onConfirm && (
          <Action kind={confirmKind} disabled={confirmDisabled} onClick={confirm}>
            {confirmLabel}
          </Action>
        )}
      </div>
    </dialog>
  )
}

// 주문취소 · 배송취소 · 반품은 붉은 글씨로 표시
const dangerTypes = new Set(['주문취소', '취소', '반품'])

export function RequestActions({ order, kind = '' }) {
  const [pending, setPending] = useState(null)
  const dialog = useRef(null)
  const navigate = useNavigate()
  const { cancelOrder } = useAccount()
  const cancelling = pending === '주문취소'
  // 배송취소·교환·반품을 신청한 주문: 신청 버튼 대신 '신청 확인'(요청 내역으로 이동)
  if (order.request) {
    return (
      <Action kind={kind} className="request-link request-link--normal" to={requestsPath}>
        신청 확인
      </Action>
    )
  }
  return (
    <>
      {(requestOptions[order.status] ?? []).map(([type, label]) => (
        <Action
          key={type}
          kind={kind}
          className={'request-link request-link--' + (dangerTypes.has(type) ? 'danger' : 'normal')}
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
        title={cancelling ? '주문을 취소하시겠습니까?' : pending && `${requestLabels[pending]} 화면으로 이동하시겠습니까?`}
        description={cancelling ? `주문번호 ${order.id} · 사용한 쿠폰과 적립금은 돌려드립니다.` : order.product.name}
        confirmLabel={cancelling ? '주문취소' : undefined}
        onConfirm={() =>
          cancelling
            ? cancelOrder(order.id)
            : navigate(requestsPath + '?' + new URLSearchParams({ order: order.id, type: pending }))
        }
      />
    </>
  )
}
