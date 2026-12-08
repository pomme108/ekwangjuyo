import { AccountPopup } from './AccountPopup'
import { Action, Check, FormMessage, Page, ProductPhoto, SelectAll, ProductInfo, toggle } from './ui'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { addToCart, money, products } from '../../service/sampleData'

function WishlistDetail({ product, onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
  }, [])

  return (
    <AccountPopup dialogRef={dialog} title={product.name} description={product.option} onClose={onClose}>
      <ProductPhoto product={product} />
      <strong>{money(product.price)}</strong>
    </AccountPopup>
  )
}

export function WishlistPage() {
  const { setCart, wishlist, setWishlist, recordProductView } = useAccount()
  const navigate = useNavigate()
  const purchaseDialog = useRef(null)
  const [purchaseIds, setPurchaseIds] = useState([])
  const [selection, setSelection] = useState(new Set())
  const [message, setMessage] = useState(null)
  const [detail, setDetail] = useState(null)
  const [cartToast, setCartToast] = useState(0)
  const toastTimer = useRef(null)
  const removeDialog = useRef(null)
  const [pendingRemoval, setPendingRemoval] = useState([])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])
  const rows = products.filter((product) => wishlist.includes(product.id))
  const ids = rows.map((product) => product.id)

  function add(idsToAdd) {
    setCart((cart) => addToCart(cart, idsToAdd))
    setMessage(null)
    window.clearTimeout(toastTimer.current)
    setCartToast((current) => current + 1)
    toastTimer.current = window.setTimeout(() => setCartToast(0), 2000)
  }

  function orderProducts(ids) {
    setPurchaseIds(ids)
    purchaseDialog.current.showModal()
  }

  function requestRemoval(idsToRemove) {
    if (!idsToRemove.length) return
    setPendingRemoval(idsToRemove)
    removeDialog.current.showModal()
  }

  function remove(idsToRemove) {
    if (!idsToRemove.length) return
    setWishlist(current => current.filter(id => !idsToRemove.includes(id)))
    setSelection(current => new Set([...current].filter(id => !idsToRemove.includes(id))))
    setMessage({ text: `상품 ${idsToRemove.length}개의 찜을 해제했습니다.` })
  }

  return (
    <Page title="위시리스트">
      <div className="account-selection account-selection--wish">
        <div className="account-selection__top">
          <SelectAll ids={ids} selection={selection} onChange={setSelection} />
        </div>
        {rows.length ? (
          <ul className="account-selection__rows">
            {rows.map((product) => (
              <li key={product.id} className="account-selection__row">
                <Check
                  aria-label={product.name + ' 선택'}
                  checked={selection.has(product.id)}
                  onChange={() => setSelection((current) => toggle(current, product.id))}
                />
                <button type="button" className="wish-product-detail" onClick={() => { recordProductView(product.id); setDetail(product) }} aria-label={product.name + ' 상세보기'}>
                  <ProductInfo product={product} price={money(product.price)} />
                </button>
                <div className="account-wish-actions">
                  <Action onClick={() => add([product.id])}>장바구니</Action>
                  <Action kind="primary" onClick={() => orderProducts([product.id])}>주문하기</Action>
                </div>
                <button className="account-remove" type="button" aria-label={product.name + ' 찜 해제'} aria-haspopup="dialog" onClick={() => requestRemoval([product.id])}>×</button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="account-empty">찜한 상품이 없습니다.</p>
        )}
        <div className="account-selection__bulk-delete">
          <Action disabled={!ids.length} aria-haspopup="dialog" onClick={() => requestRemoval(ids)}>전체삭제</Action>
          <Action disabled={!selection.size} aria-haspopup="dialog" onClick={() => requestRemoval(ids.filter(id => selection.has(id)))}>선택삭제</Action>
        </div>
        <div className="account-selection__bottom">
          <span>선택한 상품 {selection.size}개</span>
          <div className="account-actions">
            <Action disabled={!selection.size} onClick={() => add(ids.filter(id => selection.has(id)))}>선택담기</Action>
            <Action kind="primary" disabled={!ids.length} onClick={() => add(ids)}>전체담기</Action>
          </div>
        </div>
        <FormMessage message={message} />
        {createPortal(
          <div className="account-cart-toast" role="status">
            {cartToast > 0 && <span key={cartToast}>장바구니에 담았습니다.</span>}
          </div>,
          document.body,
        )}
        <AccountPopup dialogRef={purchaseDialog} title="구매하시겠습니까?" description="선택한 상품의 구매 페이지로 이동합니다." confirmDisabled={!purchaseIds.length}
          onConfirm={() => { setCart(cart => addToCart(cart, purchaseIds)); navigate('/purchase', { state: { productIds: purchaseIds } }) }} />
        {detail && <WishlistDetail product={detail} onClose={() => setDetail(null)} />}
        <AccountPopup
          dialogRef={removeDialog}
          title="찜을 해제하시겠습니까?"
          description={pendingRemoval.length === 1 ? products.find(p => p.id === pendingRemoval[0])?.name : `상품 ${pendingRemoval.length}개`}
          confirmLabel="찜 해제"
          confirmKind="danger-filled"
          confirmDisabled={!pendingRemoval.length}
          onConfirm={() => remove(pendingRemoval)}
        />
      </div>
    </Page>
  )
}
