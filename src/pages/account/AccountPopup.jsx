import { useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Action, requestOptions, requestLabels, requestsPath } from './ui'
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
}) {
  const titleId = useId()
  const descriptionId = useId()

  function close() {
    dialogRef.current.close()
  }

  function confirm() {
    close()
    onConfirm()
  }

  return (
    <dialog
      ref={dialogRef}
      className="account-popup"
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
