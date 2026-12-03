import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAccount } from './AccountContext'
import { AccountPopup } from './AccountPopup'
import { Action, Check, FormMessage, Page, ProductPhoto } from './ui'
import { addToCart, money, products } from '../../service/sampleData'
import { SelectAll, ProductInfo } from './CartComponents'
import { toggle } from './accountUtils'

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
  const [selection, setSelection] = useState(new Set())
  const [message, setMessage] = useState(null)
  const [detail, setDetail] = useState(null)
  const [cartToast, setCartToast] = useState(0)
  const toastTimer = useRef(null)
  const removeDialog = useRef(null)
  const [pendingRemoval, setPendingRemoval] = useState(null)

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

  function remove(product) {
    setWishlist((current) => current.filter((id) => id !== product.id))
    setSelection((current) => new Set([...current].filter((id) => id !== product.id)))
    setMessage({ text: `${product.name} 찜을 해제했습니다.` })
  }

  return (
    <Page title="찜한 상품" description={`저장한 상품 ${rows.length}개`}>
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
                <ProductInfo product={product} />
                <strong>{money(product.price)}</strong>
                <div className="account-wish-actions">
                  <Action
                    aria-haspopup="dialog"
                    aria-label={product.name + ' 상세보기'}
                    onClick={() => {
                      recordProductView(product.id)
                      setDetail(product)
                    }}
                  >
                    상세보기
                  </Action>
                  <Action onClick={() => add([product.id])}>장바구니 담기</Action>
                  <Action
                    kind="danger"
                    aria-label={product.name + ' 찜 해제'}
                    aria-haspopup="dialog"
                    onClick={() => {
                      setPendingRemoval(product)
                      removeDialog.current.showModal()
                    }}
                  >
                    찜 해제
                  </Action>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="account-empty">찜한 상품이 없습니다.</p>
        )}
        <div className="account-selection__bottom">
          <span>선택한 상품 {selection.size}개</span>
          <div className="account-actions">
            <Action kind="soft" disabled={!selection.size} onClick={() => add([...selection])}>
              선택 상품 담기
            </Action>
            <Action kind="soft" disabled={!ids.length} onClick={() => add(ids)}>
              전체 담기
            </Action>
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
        <AccountPopup
          dialogRef={removeDialog}
          title="찜을 해제하시겠습니까?"
          description={pendingRemoval?.name}
          confirmLabel="찜 해제"
          confirmKind="danger-filled"
          onConfirm={() => remove(pendingRemoval)}
        />
      </div>
    </Page>
  )
}
