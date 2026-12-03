import { useId } from 'react'
import { Action } from './ui'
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
          {onConfirm ? '취소' : '닫기'}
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
