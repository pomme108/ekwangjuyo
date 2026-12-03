import { useRef, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { Field, ProductPhoto } from './ui'
import { money, products, saveAddress } from '../../service/sampleData'
import './scss/purchase.scss'

const emptyContact = { recipient: '', phone: '', landline: '', postcode: '', address: '', detail: '' }
const methods = [
  ['card', '카드 결제'],
  ['escrow', '에스크로 (실시간 계좌이체)'],
  ['deposit', '무통장 입금'],
]

function Panel({ title, caption, children }) {
  return (
    <details className="checkout-card" open>
      <summary>
        {title}
        {caption && <span>{caption}</span>}
        <svg className="checkout-card__chevron" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="m5 9 7 7 7-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </summary>
      <div className="checkout-card__body">{children}</div>
    </details>
  )
}

function ContactFields({ prefix, contact, change, same, shipping, children }) {
  const address = useRef(null)
  function field(key, label, props = {}) {
    return (
      <Field
        name={prefix + '-' + key}
        label={label}
        value={contact[key]}
        readOnly={same}
        onChange={(event) => change(key, event.target.value)}
        {...props}
      />
    )
  }
  return (
    <div className="checkout-fields" ref={address}>
      {field('recipient', shipping ? '받는 사람 *' : '주문자 *', {
        required: true,
        autoComplete: prefix + ' name',
      })}
      {children}
      {field('phone', '휴대전화 *', { required: true, type: 'tel', autoComplete: prefix + ' tel' })}
      {field('landline', '일반전화', { type: 'tel' })}
      <div className="checkout-inline">
        {field('postcode', '우편번호 *', {
          required: true,
          inputMode: 'numeric',
          autoComplete: prefix + ' postal-code',
        })}
        <button
          type="button"
          onClick={() => address.current.querySelector('input[name="' + prefix + '-address"]').focus()}
        >
          주소 입력
        </button>
      </div>
      {field('address', '기본주소 *', { required: true, autoComplete: prefix + ' address-line1' })}
      {field('detail', '나머지 주소', { autoComplete: prefix + ' address-line2' })}
    </div>
  )
}

export function PurchasePage() {
  const { addresses, setAddresses, cart, user } = useAccount()
  const { state } = useLocation()
  const [buyer, setBuyer] = useState({ ...emptyContact, recipient: user?.displayName ?? '' })
  const [shipping, setShipping] = useState(emptyContact)
  const [same, setSame] = useState(true)
  const [addressMode, setAddressMode] = useState('direct')
  const [method, setMethod] = useState(() => sessionStorage.getItem('checkout-method') || 'card')
  const [coupon, setCoupon] = useState(false)
  const [code, setCode] = useState('')
  const [codeStatus, setCodeStatus] = useState('')
  const [message, setMessage] = useState('')
  const ids = Array.isArray(state?.productIds) ? state.productIds : []
  const items = products.filter((product) => ids.includes(product.id) && cart[product.id])
  const quantity = items.reduce((sum, product) => sum + cart[product.id], 0)
  const subtotal = items.reduce((sum, product) => sum + product.price * cart[product.id], 0)
  const eligible = Boolean(user) && subtotal >= 30000
  const discount = coupon && eligible ? Math.floor(subtotal * 0.05) : 0
  const total = subtotal - discount
  const destination = same ? buyer : shipping

  if (!items.length) return <Navigate to="/cart" replace />

  function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (user && data.has('save-address')) {
      const existing = addresses.find(
        (entry) =>
          entry.postcode === destination.postcode &&
          entry.address === destination.address &&
          entry.detail === destination.detail &&
          entry.recipient === destination.recipient &&
          entry.phone === destination.phone,
      )
      setAddresses((previous) =>
        saveAddress(previous, {
          ...destination,
          id: existing?.id ?? crypto.randomUUID(),
          label: existing?.label ?? '기본 배송지',
          primary: true,
        }),
      )
    }
    if (data.has('remember-method')) sessionStorage.setItem('checkout-method', method)
    else sessionStorage.removeItem('checkout-method')
    setMessage('주문 정보를 확인했습니다. 실제 결제는 연결 전입니다.')
  }

  return (
    <main className="checkout">
      <header className="checkout-top">
        <div className="checkout-wrap checkout-top__links">
          <Link to="/">광주요</Link>
          <nav aria-label="쇼핑 링크">
            <Link to="/cart">장바구니</Link>
            <Link to={user ? '/mypage' : '/login'}>{user ? '내 계정' : '로그인'}</Link>
          </nav>
        </div>
        <div className="checkout-wrap">
          <h1>주문/결제</h1>
        </div>
      </header>
      <form
        className="checkout-wrap checkout-grid"
        onSubmit={submit}
        onInvalid={(event) => {
          const panel = event.target.closest('details')
          if (panel) panel.open = true
        }}
      >
        <div className="checkout-main">
          <Panel title="구매상품" caption={quantity + '개'}>
            <ul className="checkout-items">
              {items.map((product) => (
                <li key={product.id}>
                  <ProductPhoto product={product} />
                  <div>
                    <strong>{product.name}</strong>
                    <p>
                      {product.option} · {cart[product.id]}개
                    </p>
                  </div>
                  <strong>{money(product.price * cart[product.id])}</strong>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="주문 정보">
            <ContactFields
              prefix="billing"
              contact={buyer}
              change={(key, value) => setBuyer((previous) => ({ ...previous, [key]: value }))}
            >
              <Field
                name="email"
                label="이메일 *"
                type="email"
                autoComplete="email"
                defaultValue={user?.email ?? ''}
                required
              />
            </ContactFields>
          </Panel>
          <Panel title="배송지">
            <div className="checkout-delivery" aria-label="배송지 입력 방식">
              <button
                type="button"
                aria-pressed={addressMode === 'recent'}
                onClick={() => setAddressMode('recent')}
              >
                최근 배송지
              </button>
              <button
                type="button"
                aria-pressed={addressMode === 'direct'}
                onClick={() => setAddressMode('direct')}
              >
                직접입력
              </button>
            </div>
            {addressMode === 'recent' && (
              <div className="checkout-note">
                {user && addresses.length ? (
                  addresses.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        setShipping({ ...emptyContact, ...entry })
                        setSame(false)
                        setAddressMode('direct')
                      }}
                    >
                      {entry.recipient} · {entry.address}
                    </button>
                  ))
                ) : (
                  <p>저장된 배송지가 없습니다.</p>
                )}
              </div>
            )}
            <label className="checkout-check">
              <input
                type="checkbox"
                checked={same}
                onChange={(event) => {
                  if (!event.target.checked) setShipping(buyer)
                  setSame(event.target.checked)
                }}
              />
              주문자 정보와 동일
            </label>
            <ContactFields
              prefix="shipping"
              contact={destination}
              same={same}
              shipping
              change={(key, value) => setShipping((previous) => ({ ...previous, [key]: value }))}
            />
            <label className="checkout-field">
              배송 요청사항
              <select name="delivery-note" defaultValue="">
                <option value="">메시지 선택 (선택사항)</option>
                <option>문 앞에 놓아주세요</option>
                <option>배송 전에 연락해 주세요</option>
                <option>경비실에 맡겨주세요</option>
              </select>
            </label>
            <label className="checkout-check">
              <input type="checkbox" name="save-address" disabled={!user} />
              기본 배송지로 저장
            </label>
          </Panel>
          <Panel title="할인/부가결제">
            <div className="checkout-inline">
              <Field
                label="할인코드 적용"
                name="discount-code"
                value={code}
                onChange={(event) => {
                  setCode(event.target.value)
                  setCodeStatus('')
                }}
              />
              <button
                type="button"
                disabled={!code.trim()}
                onClick={() => setCodeStatus('사용할 수 있는 할인코드를 찾지 못했습니다.')}
              >
                코드 적용
              </button>
            </div>
            {codeStatus && (
              <p role="status" className="checkout-note">
                {codeStatus}
              </p>
            )}
            <div className="checkout-inline">
              <Field label="쿠폰 할인" value={money(discount)} readOnly />
              <button type="button" disabled={!eligible} onClick={() => setCoupon(!coupon)}>
                {coupon ? '쿠폰 해제' : '쿠폰 적용'}
              </button>
            </div>
            <p className="checkout-note">보유쿠폰 {user ? '1개 · 3만원 이상 주문 시' : '0개'}</p>
            <div className="checkout-total">
              <span>적용금액</span>
              <strong>−{money(discount)}</strong>
            </div>
          </Panel>
          <Panel title="추가입력">
            <Field name="gift" label="선물하기" placeholder="선물 메시지를 입력해 주세요" />
          </Panel>
          <Panel title="결제수단">
            <fieldset className="checkout-methods" aria-label="결제수단 선택">
              {methods.map(([value, label]) => (
                <label key={value} className="checkout-method">
                  <input
                    type="radio"
                    name="method"
                    value={value}
                    checked={method === value}
                    onChange={() => setMethod(value)}
                  />
                  {label}
                </label>
              ))}
            </fieldset>
            <p className="checkout-note">결제수단에 따라 결제 가능 금액이 달라질 수 있습니다.</p>
            <label className="checkout-check">
              <input name="remember-method" type="checkbox" />
              결제수단을 다음에도 사용
            </label>
          </Panel>
        </div>
        <aside className="checkout-card checkout-pay">
          <h2>결제정보</h2>
          <dl>
            <div>
              <dt>구매상품</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            <div>
              <dt>배송비</dt>
              <dd>{money(0)}</dd>
            </div>
            <div>
              <dt>할인/부가결제</dt>
              <dd>−{money(discount)}</dd>
            </div>
            <div className="checkout-total">
              <dt>최종 결제 금액</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>
          <details className="checkout-rewards">
            <summary>
              적립 혜택 <strong>{money(user ? Math.floor(total / 100) : 0)}</strong>
            </summary>
            <p>
              {user
                ? '구매 확정 후 결제 금액의 1%가 적립됩니다.'
                : '회원 주문 시 적립 혜택을 받을 수 있습니다.'}
            </p>
          </details>
          <button type="submit" className="checkout-submit">
            {money(total)} 결제하기
          </button>
          {message && (
            <p role="status" className="checkout-note">
              {message}
            </p>
          )}
        </aside>
      </form>
    </main>
  )
}
