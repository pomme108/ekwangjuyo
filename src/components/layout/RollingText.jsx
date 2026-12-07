import './scss/rolling-text.scss'

export function RollingText({ children }) {
  return (
    <span className="rolling-text">
      <span className="rolling-text__track">
        {children}
        <span className="rolling-text__copy" aria-hidden="true">{children}</span>
      </span>
    </span>
  )
}
