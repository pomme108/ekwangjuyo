import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { CollapsibleList, Field, ProductPhoto, Action, secretInput } from './ui'
import { AddressSearch } from './AddressSearch'
import { PhoneInput, displayPhone } from './MemberFields'
import { AccountPopup } from './AccountPopup'
import { rememberCompletedOrder } from './GuestPages'
import { useAccount } from './AccountContext'
import { formatPhone, money, saveAddress } from '../../service/sampleData'
import { findProduct } from '../../service/accountProducts'
import { createOrder, saveGuestOrder, validGuestPassword } from '../../service/checkoutOrders'
import { loadMemberProfile, saveMemberProfile } from '../../service/memberProfile'
import { availableRegisteredCoupons, welcomeCouponsLeft } from '../../service/coupons'
import { earnedPointsFor, floorTen, pointsSummary } from '../../service/points'
import './scss/purchase.scss'

const blank = { recipient: '', email: '', phone: '', landline: '', postcode: '', address: '', detail: '' }
const methods = [['card', '카드 결제'], ['escrow', '에스크로 계좌이체'], ['deposit', '무통장 입금'], ['kakao', '카카오페이'], ['naver', '네이버페이'], ['toss', '토스페이']]

const payIcons = {
  card: 'card_icon',
  escrow: 'ascro_icon',
  deposit: 'bank_icon',
  kakao: 'KakaoPay_CI_combination_with_BG',
  naver: 'symbol_cr_npaygr_large',
  toss: 'Toss_Logo_Simple',
}
function PayIcon({ method }) {
  const extensions = ['svg', 'png', 'webp', 'jpg', 'jpeg']
  const [index, setIndex] = useState(0)
  if (!payIcons[method] || index >= extensions.length) return null
  return <img className="checkout-brand-icon" src={`/images/icon/${payIcons[method]}.${extensions[index]}`} alt="" onError={() => setIndex(i => i + 1)} />
}

function Panel({ title, action, children, className = '' }) {
  return <section className={'checkout-card ' + className}>
    <div className="checkout-card__heading"><h2>{title}</h2>{action}</div>
    <div className="checkout-card__body">{children}</div>
  </section>
}

function Fields({ contact, setContact, shipping = false, same = false }) {
  const fieldsRef = useRef(null)
  const fields = shipping
    ? [['recipient', '받는 사람'], ['phone', '휴대전화', 'tel'], ['landline', '일반전화', 'tel'], ['postcode', '우편번호'], ['address', '기본주소'], ['detail', '나머지 주소']]
    : [['recipient', '주문자'], ['email', '이메일', 'email'], ['phone', '휴대전화', 'tel'], ['landline', '일반전화', 'tel'], ['postcode', '우편번호'], ['address', '기본주소'], ['detail', '나머지 주소']]
  return <div className="checkout-fields" ref={fieldsRef}>
    {fields.map(([key, label, type]) => {
      // 휴대전화·일반전화: 앞번호 선택 + 중간번호 + 끝번호 (숫자만)
      if (type === 'tel') return <PhoneInput key={key} label={label} kind={key === 'phone' ? 'mobile' : 'landline'} value={contact[key] || ''}
        required={key === 'phone'} disabled={same} onChange={digits => setContact(prev => ({ ...prev, [key]: digits }))} />
      const field = <Field key={key} name={key} label={label} type={type || 'text'} value={contact[key] || ''}
        required={!['detail', 'landline'].includes(key)} disabled={same || key === 'postcode' || key === 'address'} inputMode={type === 'tel' ? 'numeric' : undefined} maxLength={type === 'tel' ? 11 : undefined} pattern={type === 'tel' ? '0[0-9]{8,10}' : undefined} title={type === 'tel' ? '숫자만 입력해 주세요. 예: 01012345678' : undefined}
        onChange={e => setContact(prev => ({ ...prev, [key]: type === 'tel' ? e.target.value.replace(/[^0-9]/g, '').slice(0, 11) : e.target.value }))} placeholder={label + ' 입력'} />
      return key === 'postcode' ? <div key={key} className="checkout-postcode">{field}<AddressSearch disabled={same} onSelect={({ postcode, address }) => {
        setContact(previous => ({ ...previous, postcode, address, detail: previous.postcode === postcode && previous.address === address ? previous.detail : '' }))
        fieldsRef.current?.querySelector('input[name="detail"]')?.focus()
      }} /></div> : field
    })}

  </div>
}

export function PurchasePage() {
  const { ready, user, isDemoUser } = useAccount()
  const uid = ready && user && !isDemoUser ? user.uid : null
  const [profileResult, setProfileResult] = useState(null)
  useEffect(() => {
    if (!uid) return
    let active = true
    loadMemberProfile(uid).then(
      profile => { if (active) setProfileResult({ uid, profile }) },
      () => { if (active) setProfileResult({ uid, error: true }) },
    )
    return () => { active = false }
  }, [uid])

  if (!ready) return <main className="checkout checkout-loading">로그인 상태를 확인하고 있습니다.</main>
  if (uid && profileResult?.uid !== uid)
    return <main className="checkout checkout-loading" role="status">회원정보를 불러오는 중입니다.</main>
  const result = uid ? profileResult : null
  return <Checkout key={user?.uid || 'guest'} profile={result?.profile} profileError={result?.error} />
}

// 회원별 주문 설정: 마지막 주문 때의 '주문자 정보와 동일' · 배송 요청사항을 다음 주문에도 유지
const checkoutPrefKey = uid => 'kwangjuyo-checkout-' + uid
// 예전에 비회원(guest)으로 저장되던 설정은 지움 (비회원은 항상 기본 상태)
try { localStorage.removeItem(checkoutPrefKey('guest')) } catch { /* 저장소 사용 불가 */ }
function readCheckoutPref(uid) {
  try { return JSON.parse(localStorage.getItem(checkoutPrefKey(uid))) || {} } catch { return {} }
}

function Checkout({ profile, profileError }) {
  const { addresses, setAddresses, cart, setCart, user, isDemoUser, orders, addOrder, setMember } = useAccount()
  const { state } = useLocation()
  const navigate = useNavigate()
  // 이 회원(UID · 비회원은 guest)의 지난 주문 설정
  // 회원만 UID별로 저장 · 비회원은 저장된 설정 없이 항상 기본 상태(선택 안 됨)
  const prefOwner = user?.uid || null
  const [pref] = useState(() => (prefOwner ? readCheckoutPref(prefOwner) : {}))
  const saved = user ? addresses.find(a => a.primary) || addresses[0] : null
  const digits = value => value?.includes('•') ? '' : (value || '').replace(/[^0-9]/g, '')
  const [buyer, setBuyer] = useState(() => ({
    ...blank, ...saved,
    recipient: profile?.name || user?.displayName || saved?.recipient || '',
    email: isDemoUser ? 'checkout-test@example.com' : user?.email || saved?.email || '',
    phone: isDemoUser ? '01000001234' : digits(profile?.phone || user?.phoneNumber || saved?.phone),
    landline: isDemoUser ? '020001234' : digits(profile?.landline ?? saved?.landline),
    // 주문자 주소: 배송지 관리에서 정한 기본 배송지(수정한 내용) → 없으면 회원정보 주소
    postcode: saved?.postcode || profile?.postcode || (isDemoUser ? '00000' : ''),
    address: saved?.address || profile?.address || '',
    detail: saved ? saved.detail ?? '' : profile?.detail ?? '',
  }))
  const [editingBuyer, setEditingBuyer] = useState(false)
  // 배송지(직접입력)는 빈 칸에서 시작 · '최근 배송지'에서 고르거나 '주문자 정보와 동일'로 채움
  const [shipping, setShipping] = useState(() => ({ ...blank }))
  const [same, setSame] = useState(() => Boolean(pref.same))
  // 최근 배송지: 지난 주문들의 배송지 (같은 주소는 한 번만)
  const recentShipping = [...new Map(orders.filter(order => order.shipping?.address)
    .map(order => [[order.shipping.recipient, order.shipping.address, order.shipping.detail].join('|'), order.shipping])).values()]
  const [addressMode, setAddressMode] = useState('direct')
  const [cardCompany, setCardCompany] = useState(() => (pref.payment?.method === 'card' ? pref.payment.cardCompany || '' : ''))
  const [installments, setInstallments] = useState(() => (pref.payment?.method === 'card' && pref.payment.installments) || '일시불')
  const [saveDelivery, setSaveDelivery] = useState(false)
  // '결제수단을 다음에도 사용': 결제수단 · 카드사 · 할부를 회원별로 저장해 다음 주문에 그대로 선택
  const [rememberMethod, setRememberMethod] = useState(() => Boolean(pref.payment))
  const [method, setMethod] = useState(() => pref.payment?.method || 'card')
  const [coupon, setCoupon] = useState('')
  // 적립금: 입력칸(숫자만, 10원 단위) · 전액 사용 체크 · 적립금 사용 버튼(눌린 상태 = 적용)
  const [pointsText, setPointsText] = useState('0')
  const [pointsOn, setPointsOn] = useState(false)
  const [fullPoints, setFullPoints] = useState(false)
  const pointsInput = useRef(null)
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [complete, setComplete] = useState(null)
  const [pending, setPending] = useState(null)
  const dialog = useRef(null)
  const lock = useRef(false)
  const ids = Array.isArray(state?.productIds) ? state.productIds : []
  const items = ids.filter(id => cart[id]).map(id => ({ product: findProduct(id), quantity: cart[id] })).filter(item => item.product)
  const subtotal = items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0)
  const deliveryFee = subtotal >= 70000 ? 0 : 3000
  // 사용할 수 있는 쿠폰: 신규 회원 5%(기본 지급) + 쿠폰번호로 등록한 쿠폰
  const couponOptions = user ? [
    ...(welcomeCouponsLeft(orders) ? [{ key: 'welcome', label: '5% 쿠폰', rate: .05, minimum: 30000 }] : []),
    ...availableRegisteredCoupons(user.uid, orders).map(c => ({ key: c.id, couponId: c.id, label: Math.round(c.rate * 100) + '% 쿠폰', rate: c.rate, minimum: c.minimum })),
  ] : []
  const selectedCoupon = couponOptions.find(option => option.key === coupon && subtotal >= option.minimum)
  const availablePoints = pointsSummary(orders).balance
  const discount = selectedCoupon ? Math.floor(subtotal * selectedCoupon.rate) : 0
  const maxPoints = user ? floorTen(Math.min(availablePoints, subtotal - discount + deliveryFee)) : 0
  const pointsValue = fullPoints ? maxPoints : Math.min(maxPoints, Number(pointsText) || 0)
  const appliedPoints = pointsOn ? pointsValue : 0
  const pointsDisplay = user ? Number(fullPoints ? maxPoints : pointsText).toLocaleString('ko-KR') : ''
  // 숫자만 · 보유(사용 가능) 금액을 넘으면 최대 금액으로 고정
  const typePoints = value => setPointsText(String(Math.min(maxPoints, Number(value.replace(/\D/g, '')) || 0)))
  // 입력을 마치면 1의 자리는 반올림해서 10원 단위로
  const roundPoints = () => Math.min(maxPoints, Math.round((Number(pointsText) || 0) / 10) * 10)
  function togglePoints() {
    pointsInput.current?.setCustomValidity('')
    if (pointsOn) { setPointsOn(false); setFullPoints(false); setPointsText('0'); return }
    const value = roundPoints()
    setPointsText(String(value))
    if (value > 0) setPointsOn(true)
  }
  function toggleFullPoints(checked) {
    pointsInput.current?.setCustomValidity('')
    setFullPoints(checked)
    setPointsOn(checked)
    setPointsText(checked ? String(maxPoints) : '0')
  }
  const total = subtotal + deliveryFee - discount - appliedPoints
  const destination = same ? buyer : shipping

  // 주문자 정보 '완료': 회원정보(Firestore users/{uid})에 저장 + 기본 배송지가 있으면 같은 내용으로 맞춤
  const [savingBuyer, setSavingBuyer] = useState(false)
  async function toggleBuyerEdit() {
    if (!editingBuyer) { setEditingBuyer(true); setMessage(''); return }
    if (![buyer.recipient, buyer.email, buyer.phone, buyer.postcode, buyer.address].every(v => String(v || '').trim())) { setMessage('필수 주문자 정보를 입력해 주세요.'); return }
    if (!/^0[0-9]{8,10}$/.test(buyer.phone) || (buyer.landline && !/^0[0-9]{8,10}$/.test(buyer.landline))) { setMessage('휴대전화·일반전화는 숫자로 된 전화번호만 입력해 주세요.'); return }
    if (isDemoUser) { setEditingBuyer(false); setMessage(''); return }
    setSavingBuyer(true)
    try {
      const nextProfile = { ...profile, name: buyer.recipient.trim(), phone: buyer.phone, landline: buyer.landline || '',
        postcode: buyer.postcode, address: buyer.address, detail: (buyer.detail || '').trim() }
      const savedProfile = await saveMemberProfile(user.uid, nextProfile)
      setMember({ profile: savedProfile })
      if (saved) setAddresses(list => list.map(a => a.id === saved.id
        ? { ...a, recipient: savedProfile.name, phone: formatPhone(savedProfile.phone),
            postcode: savedProfile.postcode, address: savedProfile.address, detail: savedProfile.detail } : a))
      setEditingBuyer(false)
      setMessage('')
    } catch {
      setMessage('주문자 정보를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    } finally { setSavingBuyer(false) }
  }

  function submit(event) {
    event.preventDefault()
    if (lock.current) return
    if (user && editingBuyer) { setMessage('주문자 정보 수정을 완료해 주세요.'); return }
    if (![buyer.recipient, buyer.email, buyer.phone, buyer.postcode, buyer.address, destination.recipient, destination.phone, destination.postcode, destination.address].every(v => String(v || '').trim())) {
      setMessage('주문자와 배송지 정보를 모두 입력해 주세요.'); return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.email) || buyer.phone.includes('•') || destination.phone.includes('•')) { setMessage('유효한 이메일과 연락처를 입력해 주세요.'); return }
    if (![buyer.phone, destination.phone].every(v => /^0[0-9]{8,10}$/.test(v)) || ![buyer.landline, destination.landline].every(v => !v || /^0[0-9]{8,10}$/.test(v))) { setMessage('휴대전화·일반전화는 숫자로 된 전화번호만 입력해 주세요.'); return }
    // 비회원 주문조회 비밀번호: 빈 칸 안내처럼 비밀번호 칸 바로 옆에 경고 표시
    if (!user && (!validGuestPassword(password) || password !== passwordConfirm)) {
      const invalid = !validGuestPassword(password)
      const field = event.currentTarget.elements.namedItem(invalid ? 'guest-password' : 'guest-password-confirm')
      setMessage('')
      field.setCustomValidity(invalid ? '영문·숫자·특수문자 중 2가지 이상 조합, 10~16자로 입력해야 합니다.' : '비밀번호가 일치하지 않습니다. 다시 입력해 주세요.')
      field.reportValidity()
      return
    }
    // 적립금 금액만 적고 '적립금 사용'을 누르지 않았으면 입력칸 아래에 안내 (다른 입력 경고와 같은 방식)
    if (user && !pointsOn && (Number(pointsText) || 0) > 0) {
      const field = pointsInput.current
      setMessage('')
      field.setCustomValidity('적립금 사용을 눌러주세요.')
      field.reportValidity()
      return
    }
    const form = new FormData(event.currentTarget)
    const order = createOrder({ items, buyer: { ...buyer, recipient: buyer.recipient.trim() }, shipping: destination,
      subtotal, deliveryFee, discount, couponId: discount ? selectedCoupon.couponId : undefined, points: appliedPoints, earnedPoints: user ? earnedPointsFor(total) : 0, total, method, cardCompany: method === 'card' ? cardCompany : null, installments: method === 'card' ? installments : null, note: form.get('delivery-note') })
    setPending(order); setMessage(''); dialog.current.showModal()
  }

  async function confirm() {
    if (!pending || lock.current) return
    lock.current = true; setBusy(true)
    try {
      if (user) {
        addOrder(pending)
        // '기본 배송지로 저장': 이번 배송지를 배송지 관리의 기본 배송지로 저장 (같은 주소가 있으면 그 배송지를 기본으로)
        if (saveDelivery) {
          const s = pending.shipping
          setAddresses(previous => {
            const existing = previous.find(a => a.address === s.address && (a.detail || '') === (s.detail || '') && a.recipient === s.recipient)
            return saveAddress(previous, {
              id: existing?.id || crypto.randomUUID(), label: existing?.label || '기본 배송지', primary: true,
              recipient: s.recipient, phone: formatPhone(s.phone), landline: s.landline || '',
              postcode: s.postcode, address: s.address, detail: s.detail || '',
            })
          })
        }

      } else await saveGuestOrder(pending, password)
      // 주문 설정 저장 (회원만 UID별: 주문자 정보와 동일 · 배송 요청사항 · 결제수단)
      if (prefOwner) try {
        const nextPref = { ...readCheckoutPref(prefOwner) }
        Object.assign(nextPref, { same, note: pending.note || '' })
        if (rememberMethod) nextPref.payment = { method, cardCompany: method === 'card' ? cardCompany : '', installments: method === 'card' ? installments : '일시불' }
        else delete nextPref.payment
        localStorage.setItem(checkoutPrefKey(prefOwner), JSON.stringify(nextPref))
      } catch { /* 저장 생략 */ }
      setComplete(pending)
      setCart(previous => Object.fromEntries(Object.entries(previous).filter(([id]) => !pending.items.some(item => item.product.id === id))))
      // 주문 완료 화면 (회원: 주문 완료 · 비회원: 비회원 주문 완료)
      rememberCompletedOrder(pending, Boolean(user))
      navigate('/order-complete', { replace: true, state: { order: pending, member: Boolean(user) } })
    } catch {
      setMessage('주문 저장에 실패했습니다. 다시 시도해 주세요.')
      lock.current = false
    } finally { setBusy(false) }
  }

  if (complete) return <main className="checkout checkout-complete">
    <h1>주문이 접수되었습니다.</h1><p>주문번호 <strong>{complete.id}</strong></p>
    <p>{money(complete.total)} · {complete.status}</p>
    <p>비회원 주문조회 비밀번호와 주문번호로 배송조회를 할 수 있습니다.</p>
    <div className="checkout-actions"><Action kind="primary" to="/guest-order" state={{ orderNumber: complete.id }}>비회원 배송조회</Action><Action to="/">쇼핑 계속하기</Action></div>
  </main>
  if (!items.length) return <Navigate to="/cart" replace />

  return <main className="checkout">
    <h1>{user ? "주문·결제" : "비회원 주문·결제"}</h1>
    <p className="checkout-intro">주문 상품과 배송지를 확인하고 결제수단을 선택해 주세요.</p>
    <form className="checkout-grid" onSubmit={submit}>
      <Panel title="주문 상품" className="checkout-products">
        <CollapsibleList items={items} id="checkout-items" className="checkout-items" label="주문 상품">
          {({ product, quantity }) => <li key={product.id}>
            <ProductPhoto product={product}/><div><strong>{product.name} · 수량 {quantity}</strong><p>{money(product.price * quantity)}</p></div>
          </li>}
        </CollapsibleList>
      </Panel>
      <div className="checkout-main">
        <Panel title="주문자 정보" action={user && <button type="button" disabled={savingBuyer} onClick={toggleBuyerEdit}>{editingBuyer ? (savingBuyer ? '저장 중' : '완료') : '수정'}</button>}>
          {profileError && <p role="status">회원정보를 불러오지 못했습니다. 수정 버튼으로 주문자 정보를 입력해 주세요.</p>}
          {!user || editingBuyer ? <Fields contact={buyer} setContact={setBuyer}/> : <dl className="checkout-buyer-summary">{[['주문자',buyer.recipient],['이메일',buyer.email],['휴대전화',displayPhone(buyer.phone)],['일반전화',displayPhone(buyer.landline)],['주소',[buyer.postcode && '(' + buyer.postcode + ')',buyer.address,buyer.detail].filter(Boolean).join(' ')]].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value || '미등록'}</dd></div>)}</dl>}
        </Panel>
        <Panel title="배송지">
          <div className="checkout-delivery">
            <button type="button" aria-pressed={addressMode === 'direct'} onClick={() => { setAddressMode('direct') }}>직접입력</button>
            {/* 주문한 적이 없으면(최근 배송지 없음) 누를 수 없음 */}
            <button type="button" aria-pressed={addressMode === 'recent'} disabled={!user || !recentShipping.length} onClick={() => { setAddressMode('recent') }}>최근 배송지</button>
          </div>
          {addressMode === 'recent' && user && <select aria-label="최근 배송지 선택" value="" onChange={e => { const a = recentShipping[Number(e.target.value)]; if (a) { setShipping({ ...blank, ...a, phone: digits(a.phone), landline: digits(a.landline) }); setSame(false); setAddressMode('direct') } }}><option value="">최근 배송지 선택</option>{recentShipping.map((a, index) => <option value={index} key={index}>{a.recipient} · {a.address} {a.detail}</option>)}</select>}
          {/* 직접입력: 배송지 관리에 저장한 배송지 불러오기 */}
          {addressMode === 'direct' && user && addresses.length > 0 && <select aria-label="저장된 배송지 불러오기" value="" onChange={e => { const a = addresses.find(a => a.id === e.target.value); if (a) { setShipping({ ...blank, ...a, phone: digits(a.phone), landline: digits(a.landline) }); setSame(false) } }}><option value="">저장된 배송지 불러오기</option>{addresses.map(a => <option value={a.id} key={a.id}>{a.label}{a.primary ? ' (기본)' : ''} · {a.address} {a.detail}</option>)}</select>}
          <label className="checkout-check"><input type="checkbox" checked={same} onChange={e => { if (!e.target.checked) setShipping({ ...blank }); setSame(e.target.checked) }}/>주문자 정보와 동일</label>
          <Fields contact={destination} setContact={setShipping} shipping same={same}/>
          <select name="delivery-note" aria-label="배송 요청사항" defaultValue={pref.note || ''}><option value="">배송 요청사항을 선택해 주세요</option><option>문 앞에 놓아주세요</option><option>배송 전에 연락해 주세요</option><option>경비실에 맡겨주세요</option></select>
          <label className="checkout-check"><input type="checkbox" checked={saveDelivery} disabled={!user} onChange={e => setSaveDelivery(e.target.checked)}/>기본 배송지로 저장</label>
        </Panel>
        <Panel title="할인/부가결제">
          {/* 쿠폰: 쿠폰마다 사용 가능한 최소 주문 금액을 같이 표시 */}
          <div className="checkout-discount-line">
            <select aria-label="쿠폰 선택" disabled={!couponOptions.length} value={selectedCoupon ? selectedCoupon.key : ''} onChange={e => setCoupon(e.target.value)}>
              <option value="">{user ? (couponOptions.length ? '쿠폰 사용 안 함' : '사용 가능한 쿠폰이 없습니다') : '쿠폰은 회원만 사용 가능'}</option>
              {couponOptions.map(option => <option key={option.key} value={option.key} disabled={subtotal < option.minimum}>{option.label} ({option.minimum / 10000}만원 이상 사용 가능){subtotal < option.minimum ? ' · 사용 불가' : ''}</option>)}
            </select>
            <strong>−{money(discount)}</strong>
          </div>
          {/* 적립금: 버튼으로 전액 사용 / 사용 취소, 보유 적립금 표시 */}
          <div className="checkout-discount-line checkout-points">
            <div className="checkout-points__field">
              {/* '원'이 숫자 바로 뒤에 붙도록 입력칸 폭을 숫자 길이에 맞춤 (테두리는 바깥 label이 그림) */}
              <label className={'checkout-points__input' + (!maxPoints ? ' is-disabled' : pointsOn ? ' is-locked' : '')}>
                <input ref={pointsInput} name="points-amount" aria-label="사용할 적립금" inputMode="numeric" autoComplete="off" disabled={!maxPoints || pointsOn}
                  value={pointsDisplay} placeholder={user ? '0' : '회원만 사용 가능'}
                  style={user ? { width: (Math.max(1, pointsDisplay.replace(/,/g, '').length) + (pointsDisplay.match(/,/g)?.length ?? 0) * 0.45) + 'ch' } : undefined}
                  onChange={e => { e.target.setCustomValidity(''); typePoints(e.target.value) }} onBlur={() => setPointsText(String(roundPoints()))}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); togglePoints() } }} />
                {user && <span aria-hidden="true">원</span>}
              </label>
              <button type="button" aria-pressed={pointsOn} disabled={!maxPoints} onClick={togglePoints}>
                {pointsOn ? '사용 취소' : '적립금 사용'}
              </button>
            </div>
            <strong>−{money(appliedPoints)}</strong>
            <div className="checkout-points__info">
              <span>{user ? <>보유 적립금 <b>{money(availablePoints)}</b></> : '적립금은 회원만 사용할 수 있습니다.'}</span>
              <label className="checkout-check"><input type="checkbox" checked={fullPoints} disabled={!maxPoints} onChange={e => toggleFullPoints(e.target.checked)} />전액 사용</label>
            </div>
          </div>
        </Panel>
        {!user && <Panel title="비회원 주문조회 비밀번호">
          <p className="checkout-note">주문번호와 함께 주문·배송 조회에 사용됩니다.</p>
          <Field label="비밀번호" name="guest-password" {...secretInput()} required maxLength={16} value={password} onChange={e => { e.target.setCustomValidity(''); setPassword(e.target.value) }}/>
          <Field label="비밀번호 확인" name="guest-password-confirm" {...secretInput()} required maxLength={16} value={passwordConfirm} onChange={e => { e.target.setCustomValidity(''); setPasswordConfirm(e.target.value) }}/>
          <p className="checkout-note">영문·숫자·특수문자 중 2가지 이상 조합, 10~16자</p>
        </Panel>}
        <Panel title="결제수단">
          <fieldset className="checkout-methods" aria-label="결제수단 선택">{methods.map(([value, label]) => <label key={value} className={'checkout-method checkout-method--' + value}><input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)}/><PayIcon method={value}/><span className="checkout-method-label">{label}</span></label>)}</fieldset>
          {method === 'card' && <div className="checkout-card-select"><select aria-label="카드사 선택" required value={cardCompany} onChange={e => setCardCompany(e.target.value)}><option value="">카드사 선택</option>{['신한카드','삼성카드','현대카드','KB국민카드','롯데카드','우리카드','하나카드','NH농협카드','BC카드'].map(name => <option key={name}>{name}</option>)}</select><select aria-label="할부 선택" value={installments} onChange={e => setInstallments(e.target.value)}>{['일시불','2개월','3개월','4개월','5개월','6개월'].map(value => <option key={value}>{value}</option>)}</select></div>}
          <p className="checkout-note">결제수단에 따라 결제 가능 금액이 달라질 수 있습니다.</p>
          <label className="checkout-check"><input type="checkbox" checked={rememberMethod} disabled={!user} onChange={e => setRememberMethod(e.target.checked)}/>결제수단을 다음에도 사용</label>
        </Panel>
        <Panel title="약관 동의">
          {!user && <><label className="checkout-check"><input type="checkbox" required/>[필수] 쇼핑몰 이용약관 동의</label><label className="checkout-check"><input type="checkbox" required/>[필수] 개인정보 수집 및 이용 동의</label></>}
          <label className="checkout-check"><input type="checkbox" required/>[필수] 구매조건 확인 및 결제진행 동의</label>
        </Panel>
        <Link className="checkout-back" to="/cart">장바구니로 돌아가기</Link>
      </div>
      <aside className="checkout-card checkout-pay"><h2>결제 금액</h2>
        <dl><div><dt>상품 금액</dt><dd>{money(subtotal)}</dd></div><div><dt>배송비</dt><dd>{money(deliveryFee)}</dd></div><div><dt>할인 금액</dt><dd>{money(discount + appliedPoints)}</dd></div><div className="checkout-total"><dt>총 결제 금액</dt><dd>{money(total)}</dd></div></dl>
        <button type="submit" className="checkout-submit" disabled={busy}>{money(total)} 결제하기</button>
        <div className="checkout-applied"><span>적립 혜택</span><strong>{money(user ? earnedPointsFor(total) : 0)}</strong></div><p className="checkout-note">{user ? "결제 금액의 1% · 주문 완료 시 바로 적립" : "회원 주문 시 적립 혜택을 받을 수 있습니다."}</p><p className="checkout-note">7만원 이상 구매 시 무료배송</p>
        {message && <p className="checkout-error" role="alert">{message}</p>}
      </aside>
    </form>
    <AccountPopup dialogRef={dialog} title="결제하시겠습니까?" description={money(total) + ' 결제를 진행합니다.'} onConfirm={confirm} confirmDisabled={busy}/>
  </main>
}
