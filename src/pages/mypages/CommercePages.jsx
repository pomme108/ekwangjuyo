import { useEffect, useId, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { useAccount } from './AccountContext'
import { Action, Check, Field, FormMessage, Page, ProductPhoto } from './ui'
import { addToCart, money, products } from './sampleData'

function SelectAll({ ids, selection, onChange }) {
  const ref = useRef(null)
  const count = ids.filter(id => selection.has(id)).length
  const allSelected = Boolean(ids.length && count === ids.length)

  useEffect(() => {
    ref.current.indeterminate = count > 0 && !allSelected
  }, [count, allSelected])

  return <Check inputRef={ref} checked={allSelected} disabled={!ids.length}
    onChange={() => onChange(new Set(allSelected ? [] : ids))}>
    전체 선택 ({count}/{ids.length})
  </Check>
}

function toggle(selection, id) {
  const next = new Set(selection)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

function ProductInfo({ product }) {
  return <div className="account-product-info">
    <ProductPhoto product={product} />
    <div><h2>{product.name}</h2><p>{product.option}</p></div>
  </div>
}

function WishlistDetail({ product, onClose }) {
  const dialog = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    element.showModal()
  }, [])

  return <dialog className="account-delete-dialog account-wish-detail" ref={dialog}
    aria-labelledby={titleId} onClose={onClose}>
    <ProductPhoto product={product} />
    <h2 id={titleId}>{product.name}</h2>
    <p>{product.option}</p>
    <strong>{money(product.price)}</strong>
    <Action autoFocus onClick={() => dialog.current.close()}>닫기</Action>
  </dialog>
}

export function WishlistPage() {
  const { setCart, wishlist, setWishlist, recordProductView } = useAccount()
  const [selection, setSelection] = useState(new Set())
  const [message, setMessage] = useState(null)
  const [detail, setDetail] = useState(null)
  const [cartToast, setCartToast] = useState(0)
  const toastTimer = useRef(null)

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])
  const rows = products.filter(product => wishlist.includes(product.id))
  const ids = rows.map(product => product.id)

  function add(idsToAdd) {
    setCart(cart => addToCart(cart, idsToAdd))
    setMessage(null)
    window.clearTimeout(toastTimer.current)
    setCartToast(current => current + 1)
    toastTimer.current = window.setTimeout(() => setCartToast(0), 2000)
  }

  function remove(product) {
    setWishlist(current => current.filter(id => id !== product.id))
    setSelection(current => new Set([...current].filter(id => id !== product.id)))
    setMessage({ text: `${product.name} 찜을 해제했습니다.` })
  }

  return <Page title="찜한 상품" description={`저장한 상품 ${rows.length}개`} minHeight="1182px">
    <div className="account-selection account-selection--wish">
      <div className="account-selection__top">
        <SelectAll ids={ids} selection={selection} onChange={setSelection} /><span>가격</span>
      </div>
      {rows.length ? <ul className="account-selection__rows">
        {rows.map(product => <li key={product.id} className="account-selection__row">
          <Check aria-label={product.name + ' 선택'} checked={selection.has(product.id)}
            onChange={() => setSelection(current => toggle(current, product.id))} />
          <ProductInfo product={product} />
          <strong>{money(product.price)}</strong>
          <div className="account-wish-actions">
            <Action aria-haspopup="dialog" aria-label={product.name + ' 상세보기'} onClick={() => { recordProductView(product.id); setDetail(product) }}>상세보기</Action>
            <Action kind="danger" aria-label={product.name + ' 찜 해제'} onClick={() => remove(product)}>찜 해제</Action>
            <Action onClick={() => add([product.id])}>장바구니 담기</Action>
          </div>
        </li>)}
      </ul> : <p className="account-empty">찜한 상품이 없습니다.</p>}
      <div className="account-selection__bottom">
        <span>선택한 상품 {selection.size}개</span>
        <div className="account-actions">
          <Action kind="soft" disabled={!selection.size} onClick={() => add([...selection])}>선택 상품 담기</Action>
          <Action kind="soft" disabled={!ids.length} onClick={() => add(ids)}>전체 담기</Action>
        </div>
      </div>
      <FormMessage message={message} />
      {createPortal(
        <div className="account-cart-toast" role="status">
          {cartToast > 0 && <span key={cartToast}>장바구니에 담았습니다.</span>}
        </div>,
        document.body,
      )}
      {detail && <WishlistDetail product={detail} onClose={() => setDetail(null)} />}
    </div>
  </Page>
}

export function CartPage() {
  const { cart, setCart } = useAccount()
  const [shipment, setShipment] = useState('domestic')
  const [excluded, setExcluded] = useState(new Set())
  const navigate = useNavigate()
  const purchaseDialog = useRef(null)
  const purchaseTitle = useId()
  const purchaseDescription = useId()
  const available = products.filter(product => cart[product.id])
  const domestic = shipment === 'domestic'
  const rows = domestic ? available : []
  const ids = rows.map(product => product.id)
  const selection = new Set(ids.filter(id => !excluded.has(id)))
  const total = rows.reduce((sum, product) => selection.has(product.id) ? sum + product.price * cart[product.id] : sum, 0)

  function changeQuantity(id, delta) {
    setCart(items => items[id] ? { ...items, [id]: Math.min(99, Math.max(1, items[id] + delta)) } : items)
  }

  function remove(id) {
    setCart(items => {
      const next = { ...items }
      delete next[id]
      return next
    })
    setExcluded(current => new Set([...current].filter(item => item !== id)))
  }

  return <Page title="장바구니" description={`선택한 상품 ${selection.size}개`} minHeight="1182px">
    <div className="account-cart">
      <div className="account-selection account-selection--cart">
        <nav className="account-cart__shipping" aria-label="배송 유형">
          <button type="button" aria-pressed={domestic} onClick={() => setShipment('domestic')}>국내배송 {available.length}</button>
          <button type="button" aria-pressed={!domestic} onClick={() => setShipment('international')}>해외배송 0</button>
        </nav>
        <div className="account-selection__top">
          <SelectAll ids={ids} selection={selection} onChange={next => setExcluded(new Set(ids.filter(id => !next.has(id))))} />
          <span className="account-cart__product-heading">상품</span><span>수량</span><span>가격</span>
        </div>
        {rows.length ? <ul className="account-selection__rows">
          {rows.map(product => <li key={product.id} className="account-selection__row">
            <Check aria-label={product.name + ' 선택'} checked={selection.has(product.id)}
              onChange={() => setExcluded(current => toggle(current, product.id))} />
            <ProductInfo product={product} />
            <div className="account-cart__controls">
              <div className="account-quantity">
                <button type="button" aria-label={product.name + ' 수량 줄이기'} onClick={() => changeQuantity(product.id, -1)} disabled={cart[product.id] <= 1}>−</button>
                <output aria-label={product.name + ' 수량'}>{cart[product.id]}</output>
                <button type="button" aria-label={product.name + ' 수량 늘리기'} onClick={() => changeQuantity(product.id, 1)} disabled={cart[product.id] >= 99}>+</button>
              </div>
              <strong>{money(product.price * cart[product.id])}</strong>
              <button type="button" className="account-remove" aria-label={product.name + ' 삭제'} onClick={() => remove(product.id)}>×</button>
            </div>
          </li>)}
        </ul> : <p className="account-empty">{domestic ? '장바구니에 담긴 상품이 없습니다.' : '해외배송 상품이 없습니다.'}</p>}
        <p className="account-selection__bottom">장바구니 상품은 7일 동안 보관됩니다.</p>
      </div>
      <aside className="account-cart__summary" aria-label="주문 요약">
        <div className="account-panel">
          <h2>주문 요약</h2>
          <dl>
            <div><dt>상품 금액</dt><dd>{money(total)}</dd></div>
            <div><dt>배송비</dt><dd>무료</dd></div>
            <div className="account-cart__total"><dt>결제 예정 금액</dt><dd>{money(total)}</dd></div>
          </dl>
          <Action kind="primary" disabled={!selection.size} aria-haspopup="dialog"
            onClick={() => purchaseDialog.current.showModal()}>선택 상품 주문하기</Action>
        </div>
        <Link className="account-link" to="/">쇼핑 계속하기 →</Link>
      </aside>
    </div>
    <dialog ref={purchaseDialog} className="account-delete-dialog account-purchase-dialog"
      aria-labelledby={purchaseTitle} aria-describedby={purchaseDescription}>
      <h2 id={purchaseTitle}>구매하시겠습니까?</h2>
      <p id={purchaseDescription}>선택한 상품의 구매 페이지로 이동합니다.</p>
      <div className="account-actions">
        <Action autoFocus onClick={() => purchaseDialog.current.close()}>취소</Action>
        <Action kind="primary" disabled={!selection.size} onClick={() => {
          purchaseDialog.current.close()
          navigate('/purchase', { state: { productIds: [...selection] } })
        }}>확인</Action>
      </div>
    </dialog>
  </Page>
}

export function PurchasePage() {
  const { cart, user } = useAccount()
  const [message, setMessage] = useState(null)
  const [method, setMethod] = useState('card')
  const { state } = useLocation()
  const selectedIds = Array.isArray(state?.productIds) ? state.productIds : []
  const selected = products.filter(product => selectedIds.includes(product.id) && cart[product.id])
  const total = selected.reduce((sum, product) => sum + product.price * cart[product.id], 0)

  if (!selected.length) return <Navigate to="/cart" replace />

  return <Page title="주문·결제" description="주문 상품과 배송지를 확인하고 결제수단을 선택해 주세요." minHeight="1182px"
    crumbs={[['/cart', '장바구니']]}>
    <form className="account-purchase" onSubmit={event => {
      event.preventDefault()
      setMessage({ text: '주문 정보를 확인했어요. 현재 시안에서는 결제가 진행되지 않습니다.' })
    }}>
      <div className="account-purchase__main">
      <section className="account-panel">
        <h2>주문 상품</h2>
        <ul className="account-purchase__items">
          {selected.map(product => <li key={product.id}>
            <ProductPhoto product={product} />
            <div>
              <strong>{product.name}</strong>
              <p>{product.option} · 수량 {cart[product.id]}</p>
              <strong>{money(product.price * cart[product.id])}</strong>
            </div>
          </li>)}
        </ul>
      </section>
      <section className="account-panel">
        <h2>주문자 정보</h2>
        <Field name="buyer" label="이름" autoComplete="name" defaultValue={user?.displayName ?? ''} required />
        <Field name="email" label="이메일" type="email" autoComplete="email" defaultValue={user?.email ?? ''} required />
      </section>
      <section className="account-panel">
        <h2>배송지</h2>
        <Field name="recipient" label="받는 분" placeholder="받는 분 입력" autoComplete="shipping name" defaultValue={user?.displayName ?? ''} required />
        <Field name="phone" label="연락처" type="tel" placeholder="연락처 입력" autoComplete="shipping tel" required />
        <Field name="postcode" label="우편번호" inputMode="numeric" autoComplete="shipping postal-code" required />
        <Field name="address" label="주소" placeholder="주소 입력" autoComplete="shipping address-line1" required />
        <Field name="detail" label="상세주소" placeholder="상세주소 입력" autoComplete="shipping address-line2" />
      </section>
      <fieldset className="account-panel account-purchase__methods">
        <legend>결제수단</legend>
        {[['card', '신용카드'], ['transfer', '무통장 입금']].map(([value, label]) =>
          <label key={value}><input type="radio" name="method" value={value} checked={method === value}
            onChange={() => setMethod(value)} />{label}</label>)}
      </fieldset>
      <Action to="/cart">장바구니로 돌아가기</Action>
      </div>
      <section className="account-panel account-purchase__summary">
        <h2>결제 금액</h2>
        <dl className="account-purchase__totals">
          <div><dt>상품 금액</dt><dd>{money(total)}</dd></div>
          <div><dt>배송비</dt><dd>무료</dd></div>
          <div><dt>총 결제 금액</dt><dd>{money(total)}</dd></div>
        </dl>
        <p className="account-description">실제 결제는 연결 전입니다.</p>
        <Action type="submit" kind="primary">주문 정보 확인</Action>
        <FormMessage message={message} />
      </section>
    </form>
  </Page>
}
