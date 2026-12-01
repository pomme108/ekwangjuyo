import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { useAccount } from './AccountContext'
import { AccountPopup } from './AccountPopup'
import { Action, Check, FormMessage, Page, ProductPhoto } from './ui'
import { addToCart, money, products } from '../../service/sampleData'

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

  useEffect(() => {
    const element = dialog.current
    element.showModal()
  }, [])

  return <AccountPopup dialogRef={dialog} title={product.name} description={product.option} onClose={onClose}>
    <ProductPhoto product={product} />
    <strong>{money(product.price)}</strong>
  </AccountPopup>
}

export function WishlistPage() {
  const { setCart, wishlist, setWishlist, recordProductView } = useAccount()
  const [selection, setSelection] = useState(new Set())
  const [message, setMessage] = useState(null)
  const [detail, setDetail] = useState(null)
  const [cartToast, setCartToast] = useState(0)
  const toastTimer = useRef(null)
  const removeDialog = useRef(null)
  const [pendingRemoval, setPendingRemoval] = useState(null)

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
        <SelectAll ids={ids} selection={selection} onChange={setSelection} />
      </div>
      {rows.length ? <ul className="account-selection__rows">
        {rows.map(product => <li key={product.id} className="account-selection__row">
          <Check aria-label={product.name + ' 선택'} checked={selection.has(product.id)}
            onChange={() => setSelection(current => toggle(current, product.id))} />
          <ProductInfo product={product} />
          <strong>{money(product.price)}</strong>
          <div className="account-wish-actions">
            <Action aria-haspopup="dialog" aria-label={product.name + ' 상세보기'} onClick={() => { recordProductView(product.id); setDetail(product) }}>상세보기</Action>
            <Action onClick={() => add([product.id])}>장바구니 담기</Action>
            <Action kind="danger" aria-label={product.name + ' 찜 해제'} aria-haspopup="dialog" onClick={() => {
              setPendingRemoval(product)
              removeDialog.current.showModal()
            }}>찜 해제</Action>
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
      <AccountPopup dialogRef={removeDialog} title="찜을 해제하시겠습니까?"
        description={pendingRemoval?.name} confirmLabel="찜 해제" confirmKind="danger-filled"
        onConfirm={() => remove(pendingRemoval)} />
    </div>
  </Page>
}

export function CartPage() {
  const { cart, setCart } = useAccount()
  const [shipment, setShipment] = useState('domestic')
  const [excluded, setExcluded] = useState(new Set())
  const navigate = useNavigate()
  const purchaseDialog = useRef(null)
  const removeDialog = useRef(null)
  const [pendingRemoval, setPendingRemoval] = useState(null)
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
              <button type="button" className="account-remove" aria-label={product.name + ' 삭제'} aria-haspopup="dialog" onClick={() => {
                setPendingRemoval(product)
                removeDialog.current.showModal()
              }}>×</button>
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
    <AccountPopup
      dialogRef={removeDialog}
      title="장바구니에서 상품을 삭제하시겠습니까?"
      description={pendingRemoval?.name}
      confirmLabel="삭제"
      confirmKind="danger-filled"
      confirmDisabled={!pendingRemoval}
      onConfirm={() => {
        if (!pendingRemoval) return
        remove(pendingRemoval.id)
      }}
    />
    <AccountPopup dialogRef={purchaseDialog} title="구매하시겠습니까?"
      description="선택한 상품의 구매 페이지로 이동합니다." confirmDisabled={!selection.size}
      onConfirm={() => navigate('/purchase', { state: { productIds: [...selection] } })} />
  </Page>
}

