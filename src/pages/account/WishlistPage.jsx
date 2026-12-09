import { AccountPopup } from './AccountPopup'
import { Action, Check, FormMessage, Page, ProductPhoto, SelectAll, ProductInfo, toggle } from './ui'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { addToCart, ensureInCart, money } from '../../service/sampleData'
import { findProduct, itemKey, productColors } from '../../service/accountProducts'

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
  // 색상이 있는 상품은 가격 아래에서 색상을 골라야 장바구니·주문 가능
  const [colors, setColors] = useState({})
  const colorDialog = useRef(null)
  const [colorMissing, setColorMissing] = useState([])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])
  const rows = wishlist.map(findProduct).filter(Boolean)
  const ids = rows.map((product) => product.id)

  // 찜한 상품번호 → 장바구니에 담을 키(색상 포함). 색상을 고르지 않은 상품이 있으면 색상 선택 팝업
  function cartKeys(idsWanted) {
    const missing = idsWanted.filter(id => productColors(id).length && !colors[id])
    if (missing.length) {
      setColorMissing(missing.map(id => findProduct(id)?.name).filter(Boolean))
      colorDialog.current.showModal()
      return null
    }
    return idsWanted.map(id => itemKey(id, colors[id] || ''))
  }

  function add(idsWanted) {
    const idsToAdd = cartKeys(idsWanted)
    if (!idsToAdd) return
    setCart((cart) => addToCart(cart, idsToAdd))
    setMessage(null)
    window.clearTimeout(toastTimer.current)
    setCartToast((current) => current + 1)
    toastTimer.current = window.setTimeout(() => setCartToast(0), 2000)
  }

  function orderProducts(idsWanted) {
    const ids = cartKeys(idsWanted)
    if (!ids) return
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
          {/* 전체삭제 · 선택삭제: 전체 선택 줄 오른쪽 글씨 링크 */}
          <div className="account-selection__delete-links">
            <Action disabled={!ids.length} aria-haspopup="dialog" onClick={() => requestRemoval(ids)}>전체삭제</Action>
            <Action disabled={!selection.size} aria-haspopup="dialog" onClick={() => requestRemoval(ids.filter(id => selection.has(id)))}>선택삭제</Action>
          </div>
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
                <div className="wish-product-detail">
                  <ProductInfo
                    product={product}
                    price={money((colors[product.id] && findProduct(itemKey(product.id, colors[product.id]))?.price) || product.price)}
                    onOpen={() => { recordProductView(product.id); if (product.link) navigate(product.link); else setDetail(product) }}
                  >
                    {productColors(product.id).length > 0 && (
                      <select
                        className="account-wish-color"
                        aria-label={product.name + ' 색상 선택'}
                        value={colors[product.id] || ''}
                        onChange={e => setColors(current => ({ ...current, [product.id]: e.target.value }))}
                      >
                        <option value="">색상 선택</option>
                        {productColors(product.id).map(color => <option key={color.value} value={color.value} disabled={color.disabled}>{color.label}</option>)}
                      </select>
                    )}
                  </ProductInfo>
                </div>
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
          onConfirm={() => { setCart(cart => ensureInCart(cart, purchaseIds)); navigate('/purchase', { state: { productIds: purchaseIds } }) }} />
        {detail && <WishlistDetail product={detail} onClose={() => setDetail(null)} />}
        <AccountPopup
          dialogRef={colorDialog}
          title="색상을 선택해 주세요"
          description={colorMissing.length ? `${colorMissing.join(', ')} 상품은 색상별로 판매됩니다. 상품 가격 아래 색상 선택칸에서 원하는 색상을 먼저 고른 뒤 다시 눌러 주세요.` : undefined}
          closeLabel="확인"
        />
        <AccountPopup
          dialogRef={removeDialog}
          title="찜을 해제하시겠습니까?"
          description={pendingRemoval.length === 1 ? findProduct(pendingRemoval[0])?.name : `상품 ${pendingRemoval.length}개`}
          confirmLabel="찜 해제"
          confirmKind="danger-filled"
          confirmDisabled={!pendingRemoval.length}
          onConfirm={() => remove(pendingRemoval)}
        />
      </div>
    </Page>
  )
}
