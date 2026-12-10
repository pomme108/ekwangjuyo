import { AccountPopup } from './AccountPopup'
import { Action, Check, Page, SelectAll, ProductInfo, toggle } from './ui'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { money } from '../../service/sampleData'
import { findProduct } from '../../service/accountProducts'

export function CartPage() {
  const { cart, setCart, user, ready } = useAccount()
  const [shipment, setShipment] = useState('domestic')
  const [excluded, setExcluded] = useState(new Set())
  const navigate = useNavigate()
  const purchaseDialog = useRef(null)
  const [purchaseIds, setPurchaseIds] = useState([])
  function openPurchase(ids) { if (!ready || !ids.length) return; setPurchaseIds(ids); purchaseDialog.current.showModal() }
  const removeDialog = useRef(null)
  const [pendingRemoval, setPendingRemoval] = useState([])
  const available = Object.keys(cart).map(findProduct).filter(Boolean)
  const domestic = shipment === 'domestic'
  const rows = domestic ? available : []
  const ids = rows.map((product) => product.id)
  const selection = new Set(ids.filter((id) => !excluded.has(id)))
  const total = rows.reduce(
    (sum, product) => (selection.has(product.id) ? sum + product.price * cart[product.id] : sum),
    0,
  )

  const deliveryFee = total > 0 && total < 70000 ? 3000 : 0

  function changeQuantity(id, delta) {
    setCart((items) => (items[id] ? { ...items, [id]: Math.min(99, Math.max(1, items[id] + delta)) } : items))
  }

  function requestRemoval(ids) {
    if (!ids.length) return
    setPendingRemoval(ids)
    removeDialog.current.showModal()
  }

  function remove(ids) {
    setCart((items) => {
      const next = { ...items }
      ids.forEach(id => delete next[id])
      return next
    })
    setExcluded((current) => new Set([...current].filter((item) => !ids.includes(item))))
  }

  return (
    <Page title="장바구니">
      <div className="account-cart">
        <div className="account-selection account-selection--cart">
          <div className="account-selection__top">
            <SelectAll ids={ids} selection={selection} onChange={(next) => setExcluded(new Set(ids.filter(id => !next.has(id))))} />
            {/* 전체삭제 · 선택삭제: 전체 선택 줄 오른쪽 글씨 링크 */}
            <div className="account-selection__delete-links">
              <Action disabled={!ids.length} aria-haspopup="dialog" onClick={() => requestRemoval(ids)}>전체삭제</Action>
              <Action disabled={!selection.size} aria-haspopup="dialog" onClick={() => requestRemoval([...selection])}>선택삭제</Action>
            </div>
          </div>
          {rows.length ? (
            <ul className="account-selection__rows">
              {rows.map((product) => (
                <li key={product.id} className="account-selection__row">
                  <Check
                    aria-label={product.name + ' 선택'}
                    checked={selection.has(product.id)}
                    onChange={() => setExcluded((current) => toggle(current, product.id))}
                  />
                  <ProductInfo product={product} price={money(product.price * cart[product.id])} onOpen={product.link ? () => navigate(product.link) : undefined}>
                    <div className="account-quantity">
                      <button
                        type="button"
                        aria-label={product.name + ' 수량 줄이기'}
                        onClick={() => changeQuantity(product.id, -1)}
                        disabled={cart[product.id] <= 1}
                      >
                        −
                      </button>
                      <output aria-label={product.name + ' 수량'}>{cart[product.id]}</output>
                      <button
                        type="button"
                        aria-label={product.name + ' 수량 늘리기'}
                        onClick={() => changeQuantity(product.id, 1)}
                        disabled={cart[product.id] >= 99}
                      >
                        +
                      </button>
                    </div>
                  </ProductInfo>
                  <Action className="account-cart__individual-order" kind="primary" aria-haspopup="dialog" onClick={() => openPurchase([product.id])}>주문하기</Action>
                  <button
                      type="button"
                      className="account-remove"
                      aria-label={product.name + ' 삭제'}
                      aria-haspopup="dialog"
                      onClick={() => requestRemoval([product.id])}
                    >
                      ×
                    </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="account-empty">
              {domestic ? '장바구니에 담긴 상품이 없습니다.' : '해외배송 상품이 없습니다.'}
            </p>
          )}
          {/* 국내배송 · 해외배송: 목록 아래 왼쪽 */}
          <div className="account-selection__bulk-delete account-cart__shipping-row">
            <nav className="account-cart__shipping" aria-label="배송 유형">
              <button type="button" aria-pressed={domestic} onClick={() => setShipment('domestic')}>국내배송 {available.length}</button>
              <button type="button" aria-pressed={!domestic} onClick={() => setShipment('international')}>해외배송 0</button>
            </nav>
          </div>
          <p className="account-selection__bottom">장바구니 상품은 7일 동안 보관됩니다.</p>
        </div>
        <aside className="account-cart__summary" aria-label="주문 요약">
          <div className="account-panel">
            <h2>주문 요약</h2>
            <dl>
              <div>
                <dt>상품 금액</dt>
                <dd>{money(total)}</dd>
              </div>
              <div>
                <dt>배송비</dt>
                <dd>{deliveryFee ? money(deliveryFee) : "무료"}</dd>
              </div>
              <div className="account-cart__total">
                <dt>결제 예정 금액</dt>
                <dd>{money(total + deliveryFee)}</dd>
              </div>
            </dl>
            <div className="account-cart-order-actions">
            <Action
              disabled={!selection.size}
              aria-haspopup="dialog"
              onClick={() => openPurchase([...selection])}
            >
              선택 상품 주문하기
            </Action>
            <Action kind="primary" disabled={!ids.length} aria-haspopup="dialog" onClick={() => openPurchase(ids)}>전체 상품 주문하기</Action>
            </div>
          </div>
          <Link className="account-link" to="/">
            쇼핑 계속하기 →
          </Link>
        </aside>
      </div>
      <AccountPopup
        dialogRef={removeDialog}
        title="장바구니에서 상품을 삭제하시겠습니까?"
        description={pendingRemoval.length === 1 ? findProduct(pendingRemoval[0])?.name : `상품 ${pendingRemoval.length}개`}
        confirmLabel="삭제"
        confirmKind="danger-filled"
        confirmDisabled={!pendingRemoval.length}
        onConfirm={() => {
          if (!pendingRemoval.length) return
          remove(pendingRemoval)
        }}
      />
      <AccountPopup
        dialogRef={purchaseDialog}
        title={user ? "구매하시겠습니까?" : "비회원으로 결제하시겠습니까?"}
        description={user ? "선택한 상품의 구매 페이지로 이동합니다." : "비회원으로 주문하면 회원 할인 및 적립 혜택을 받을 수 없습니다. 비회원으로 결제를 진행하시겠습니까?"}
        confirmLabel={user ? "확인" : "비회원 구매"}
        onLogin={!user ? () => navigate('/login', { state: { from: '/cart' } }) : undefined}
        confirmDisabled={!purchaseIds.length}
        onConfirm={() => navigate('/purchase', { state: { productIds: purchaseIds } })}
      />
    </Page>
  )
}
