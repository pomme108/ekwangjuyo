import { useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Action, requestOptionsFor, requestLabels, requestsPath, dangerRequestTypes } from './ui'
import { useAccount } from './AccountContext'
import './scss/account-popup.scss'

// 공통 팝업: 제목 · 설명 · 본문(children) · 로그인 링크 · 버튼 1~2개
// onConfirm이 없으면 닫기 버튼 하나만 표시 / 피그마 '민수 / 공통 팝업'과 같은 구성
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
  onLogin,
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
          {typeof description === 'string' ? description.replace(/\. +(?=\S)/g, '.\n') : description}
        </p>
      )}
      {children && <div className="account-popup__body">{children}</div>}
      {onLogin && <button type="button" className="account-popup__login" onClick={() => { close(); onLogin() }}>로그인하러가기</button>}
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
      {requestOptionsFor(order).map(([type, label]) => (
        <Action
          key={type}
          kind={kind}
          className={'request-link request-link--' + (dangerRequestTypes.has(type) ? 'danger' : 'normal')}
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
