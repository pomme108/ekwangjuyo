import { useRef, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Action, OrderProduct, ProductPhoto, productLink, requestOptions, requestLabels, cancelLike } from './ui'
import { AccountPopup } from './AccountPopup'
import { useAccount } from './AccountContext'
import { displayPhone } from './MemberFields'
import { getGuestOrder, orderItems, updateGuestOrder } from '../../service/checkoutOrders'
import { money, orders as sampleOrders } from '../../service/sampleData'
import { catalog } from '../product/product-catalog-data'
import { ProductCatalogCard } from '../product/ProductCatalogCard'
import '../product/scss/product-list.scss'

// 비회원 주문 완료 · 비회원 배송조회 화면 (마이페이지 메뉴 없이 그리드 가운데 한 단)

const completeKey = 'kwangjuyo-order-complete'
// 주문 완료 화면을 새로고침해도 주문번호가 보이도록 이 탭에만 잠시 보관
// eslint-disable-next-line react-refresh/only-export-components
export function rememberCompletedOrder(order, member = false) {
  try { sessionStorage.setItem(completeKey, JSON.stringify({ order, member })) } catch { /* 저장 생략 */ }
}
function readCompletedOrder() {
  try { return JSON.parse(sessionStorage.getItem(completeKey)) } catch { return null }
}

// 주문한 상품과 비슷한 추천상품: 연관 상품 → 같은 분류 상품 순 (주문한 상품 · 품절 · 가격 문의 상품 제외)
function recommendFor(order, limit = 10) {
  const ordered = new Set(orderItems(order).map(({ product }) => String(product.productId ?? product.id).split('::')[0]))
  const bought = catalog.products.filter(product => ordered.has(String(product.id)))
  const related = new Set(bought.flatMap(product => (product.related_product_ids || []).map(String)))
  const categories = new Set(bought.flatMap(product => product.category_ids || []))
  const usable = product => !ordered.has(String(product.id)) && product.availability !== 'OutOfStock' && product.price > 0
  const first = catalog.products.filter(product => usable(product) && related.has(String(product.id)))
  const second = catalog.products.filter(product => usable(product) && !related.has(String(product.id)) && (product.category_ids || []).some(id => categories.has(id)))
  const list = [...first, ...second]
  return (list.length ? list : catalog.products.filter(usable)).slice(0, limit)
}

// 추천상품: 가로로 넘기는 목록 (좌우 버튼 · 손가락/트랙패드로 밀기)
function RecommendSlider({ order }) {
  const track = useRef(null)
  const products = recommendFor(order)
  if (!products.length) return null
  // 화살표: 카드 한 칸(카드 너비 + 간격)씩 이동
  const move = direction => {
    const list = track.current
    const card = list?.firstElementChild
    if (!card) return
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0
    list.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: 'smooth' })
  }
  return (
    <section className="order-recommend" aria-labelledby="order-recommend-title">
      <div className="order-recommend__head">
        <h2 id="order-recommend-title">고객님을 위한 추천상품</h2>
        <div className="order-recommend__buttons">
          <button type="button" aria-label="이전 추천상품" onClick={() => move(-1)}><span aria-hidden="true" /></button>
          <button type="button" aria-label="다음 추천상품" onClick={() => move(1)}><span aria-hidden="true" /></button>
        </div>
      </div>
      <ul className="product-catalog-grid order-recommend__track" ref={track}>
        {products.map(product => <ProductCatalogCard key={product.id} product={product} />)}
      </ul>
    </section>
  )
}

function GuestShell({ title, crumb, description, children }) {
  return (
    <main className="account-page account-page--revised account-page--guest">
      <nav className="account-crumbs" aria-label="현재 위치">
        <Link to="/">홈</Link>
        <span aria-current="page">{crumb || title}</span>
      </nav>
      <h1>{title}</h1>
      {description && <p className="account-description account-guest__intro">{description}</p>}
      {children}
    </main>
  )
}

// 주문 상품(하나씩 모두) + 배송 정보 + 결제 내역
function OrderSummary({ order, heading = '주문 상품', actions }) {
  return (
    <section className="account-inset account-detail account-order-detail">
      <div className="order-detail-heading">
        <h2>{heading} · <span className="order-id">{order.id}</span></h2>
        <span className={'order-status' + (cancelLike(order) ? ' order-status--cancel' : '')}>{order.status}</span>
        {actions && <div className="account-product-links order-detail-heading__links" aria-label="주문 요청">{actions}</div>}
      </div>
      <section className="account-panel order-detail-product">
        {orderItems(order).map(({ product, quantity }, index) => {
          const to = productLink(product)
          return (
            <div key={product.id + '-' + index} className="account-order-product order-detail-item">
              <ProductPhoto product={product} to={to} />
              <div>
                <strong>{to ? <Link className="account-product-link" to={to}>{product.name}</Link> : product.name}</strong>
                {product.option && <small className="account-description">{product.option}</small>}
                <p>수량 {quantity} · {money(product.price * quantity)}</p>
              </div>
            </div>
          )
        })}
      </section>
      {/* 신청한 내용 (비회원은 요청 내역 페이지가 없어 여기서 확인) */}
      {order.request && (
        <section className="account-panel account-guest-request" id="guest-request">
          <h2>{requestLabels[order.request.type]} 접수</h2>
          <p>{order.request.date} 신청 · 현재 상태 <b className={cancelLike(order) ? 'is-cancel' : ''}>{order.status}</b></p>
          <p>신청 사유 · {order.request.reason}</p>
        </section>
      )}
      {order.cancelled && !order.request && (
        <section className="account-panel account-guest-request">
          <h2>주문취소 접수</h2>
          <p>{order.cancelledAt} 신청 · 현재 상태 <b className="is-cancel">{order.status}</b></p>
        </section>
      )}
      <div className="account-columns">
        <section className="account-panel">
          <h2>배송 정보</h2>
          {order.shipping ? <>
            <p>{order.shipping.recipient} · {displayPhone(order.shipping.phone)}</p>
            <p>{[order.shipping.postcode && '(' + order.shipping.postcode + ')', order.shipping.address, order.shipping.detail].filter(Boolean).join(' ')}</p>
          </> : <p>배송지 정보가 없습니다.</p>}
          {order.note && <p>요청사항 · {order.note}</p>}
          <p>{order.status === '배송 중' ? '상품 배송 중' : order.status}</p>
        </section>
        <section className="account-panel">
          <h2>결제 내역</h2>
          <p>상품 {money(order.subtotal ?? order.product.price)} · 배송비 {order.deliveryFee ? money(order.deliveryFee) : "무료"}</p>
          {order.discount > 0 && <p>쿠폰 할인 −{money(order.discount)}</p>}
          {order.points > 0 && <p>적립금 사용 −{money(order.points)}</p>}
          <strong>결제 금액 {money(order.total ?? order.product.price)}</strong>
        </section>
      </div>
    </section>
  )
}

// 비회원 배송취소 · 교환 · 반품 · 주문취소: 팝업에서 사유를 적어 바로 신청 → 'OO 요청 중'
const dangerTypes = new Set(['주문취소', '취소', '반품'])
function GuestRequestActions({ order, onChange }) {
  const dialog = useRef(null)
  const reasonInput = useRef(null)
  const [type, setType] = useState(null)
  const [reason, setReason] = useState('')
  // 신청을 마친 주문은 오른쪽 위 링크 없이 아래 '신청 내용'으로만 확인
  if (order.request || order.cancelled) return null
  const options = requestOptions[order.status] ?? []
  if (!options.length) return null
  const cancelling = type === '주문취소'
  function submit() {
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()).replaceAll('-', '.')
    const change = cancelling
      ? { status: '주문취소 중', cancelled: true, cancelledAt: date, request: { type, reason: reason.trim(), date, previousStatus: order.status } }
      : { status: `${type} 요청 중`, request: { type, reason: reason.trim(), date, previousStatus: order.status } }
    const next = updateGuestOrder(order.id, { ...change, base: order }) || { ...order, ...change }
    onChange(next)
  }
  return (
    <>
      {options.map(([value, label]) => (
        <Action key={value} className={'request-link request-link--' + (dangerTypes.has(value) ? 'danger' : 'normal')} aria-haspopup="dialog"
          onClick={() => { setType(value); setReason(''); dialog.current.showModal() }}>
          {label}
        </Action>
      ))}
      <AccountPopup
        dialogRef={dialog}
        className="account-popup--wide account-guest-request-popup"
        title={type ? requestLabels[type] : ''}
        confirmLabel={type ? requestLabels[type] + ' 접수' : '확인'}
        // 버튼은 항상 눌리는 상태 · 사유가 비어 있으면 입력칸 옆에 경고를 띄우고 팝업은 그대로
        validate={() => {
          const field = reasonInput.current
          if (reason.trim()) return true
          field.setCustomValidity('신청 사유를 입력해 주세요.')
          field.reportValidity()
          return false
        }}
        onConfirm={submit}
      >
        <section className="account-guest-request-popup__order">
          <h3>신청 대상 주문</h3>
          <p className="account-description">주문번호 {order.id} · {order.date}</p>
          <OrderProduct order={order}>
            <span className="account-tag">{order.status}</span>
          </OrderProduct>
        </section>
        <label className="account-field account-guest-reason">
          <span>신청 사유</span>
          <textarea ref={reasonInput} value={reason} rows={4} maxLength={300} placeholder="신청 사유를 입력해 주세요."
            onChange={e => { e.target.setCustomValidity(''); setReason(e.target.value) }} />
        </label>
      </AccountPopup>
    </>
  )
}

// 주문 완료: 회원은 주문 내용 + 추천상품, 비회원은 배송조회에 필요한 주문번호를 크게 보여 줌
export function OrderCompletePage() {
  const { state } = useLocation()
  const saved = state?.order ? state : readCompletedOrder()
  const order = saved?.order
  const member = Boolean(saved?.member)
  const [copied, setCopied] = useState(false)
  if (!order) return <Navigate to="/" replace />
  async function copy() {
    try { await navigator.clipboard.writeText(order.id); setCopied(true) } catch { setCopied(false) }
  }
  if (member) return (
    <GuestShell title="주문 완료" description="주문이 정상적으로 접수되었습니다. 주문 내역은 마이페이지 주문·배송 조회에서도 확인할 수 있습니다.">
      <OrderSummary order={order} />
      <RecommendSlider order={order} />
      <div className="account-guest__actions">
        <Action to="/">쇼핑 계속하기</Action>
        <Action kind="primary" to={'/mypage/orders/' + order.id}>배송조회</Action>
      </div>
    </GuestShell>
  )
  return (
    <GuestShell title="비회원 주문 완료" description="주문이 정상적으로 접수되었습니다.">
      <section className="account-panel account-guest-code" aria-labelledby="guest-code-title">
        <h2 id="guest-code-title">주문번호</h2>
        <div className="account-guest-code__row">
          <strong className="order-id">{order.id}</strong>
          <button type="button" className="account-guest-code__copy" onClick={copy}>{copied ? '복사됨' : '복사하기'}</button>
        </div>
        <p>비회원 배송조회 때 <b>주문자명 · 주문번호 · 주문 시 설정한 비밀번호</b>가 필요합니다.<br />주문번호를 꼭 메모해 두세요.</p>
      </section>
      <OrderSummary order={order} />
      <div className="account-guest__actions">
        <Action to="/">쇼핑 계속하기</Action>
        <Action kind="primary" to="/guest-order" state={{ orderNumber: order.id }}>비회원 배송조회</Action>
      </div>
    </GuestShell>
  )
}

// 비회원 배송조회: 이 탭에서 조회를 마친 주문만 볼 수 있음 (다른 마이페이지는 로그인 필요)
export function GuestDeliveryPage() {
  const { user, guestOrderId, setGuestOrderId } = useAccount()
  // 신청 직후 바뀐 주문 상태를 바로 보여 주기 위한 값
  const [changed, setChanged] = useState(null)
  if (user) return <Navigate to="/mypage/orders" replace />
  if (!guestOrderId) return <Navigate to="/guest-order" replace />
  const order = (changed?.id === guestOrderId && changed) || getGuestOrder(guestOrderId) || sampleOrders.find(entry => entry.id === guestOrderId)
  if (!order) return <Navigate to="/guest-order" replace />
  return (
    <GuestShell title="비회원 배송조회" description={'주문일 ' + order.date + ' · ' + (order.buyer?.recipient || '비회원') + '님의 주문입니다.'}>
      <OrderSummary order={order} actions={<GuestRequestActions order={order} onChange={setChanged} />} />
      <p className="account-guest__notice">신청한 내용은 이 화면에서 확인할 수 있습니다. 처리 문의는 고객센터(02-400-9939)로 연락해 주세요.</p>
      <div className="account-guest__actions">
        {/* 다른 주문 조회: 비회원 조회 상태를 끝내고 조회 전 기본 상태로 */}
        <Action to="/guest-order" replace onClick={() => setGuestOrderId(null)}>다른 주문 조회</Action>
        <Action kind="primary" to="/">쇼핑 계속하기</Action>
      </div>
    </GuestShell>
  )
}
