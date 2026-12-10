import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { auth } from '../../firebase/firebase'
import { sampleOrderIds, sampleAddressIds, todayKST } from '../../service/sampleData'
import { findProduct, knownKeys } from '../../service/accountProducts'
import { canSaveMemberProfile, loadMemberProfile } from '../../service/memberProfile'
import { loadMemberExtra } from '../../service/memberExtra'
import { testAccount } from '../../service/authActions'
import { reshapeTestOrders, testOrdersVersion } from '../../service/testOrders'

const AccountContext = createContext(null)

// 예전 로컬 테스트 로그인(local-demo-test) 흔적 정리 — 테스트 계정도 이제 Firebase 회원으로 로그인
try {
  sessionStorage.removeItem('kwangjuyo-demo-login')
  for (const key of ['cart', 'wishlist', 'recent', 'posts', 'addresses', 'orders', 'coupons']) {
    localStorage.removeItem('kwangjuyo-' + key + '-local-demo-test')
  }
} catch {
  /* 저장소를 사용할 수 없는 경우 */
}

// 장바구니는 계정별로 따로 저장 (비회원은 guest)
// 예전에 모든 계정이 함께 쓰던 저장값은 예시 상품이 남아 있어 사용하지 않고 지움
const legacyCartKey = 'kwangjuyo-example-cart'
const cartKeyFor = uid => 'kwangjuyo-cart-' + (uid ?? 'guest')
const cartLifetime = 7 * 24 * 60 * 60 * 1000

try {
  localStorage.removeItem(legacyCartKey)
} catch {
  /* 저장소를 사용할 수 없는 경우 */
}

// 장바구니는 비어 있는 상태로 시작 · 상품 상세에서 담은 상품(키: 상품번호 또는 상품번호::색상)만 남김
function readCart(key, initial = {}) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (!saved?.cart || saved.expires <= Date.now()) return initial
    return Object.fromEntries(
      Object.entries(saved.cart).filter(([id, quantity]) =>
        findProduct(id) && Number.isInteger(quantity) && quantity >= 1 && quantity <= 99),
    )
  } catch {
    return {}
  }
}

function readLanguage() {
  try {
    return sessionStorage.getItem('kwangjuyo-language') === 'en' ? 'en' : 'ko'
  } catch {
    return 'ko'
  }
}

function useAccountActivity(key, initial = [], strict = false, clean = (value) => value) {
  const [fallback, setFallback] = useState({})
  let entries = fallback[key] ?? initial
  if (key && !(key in fallback)) {
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (Array.isArray(value)) entries = clean(value)
    } catch {
      /* 저장된 내역이 없으면 기본값 사용 */
    }
  }
  function update(transform) {
    if (!key) return
    const next = transform(entries)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      if (strict) throw new Error("주문을 저장하지 못했습니다.")
      /* 현재 내역 유지 */
    }
    setFallback((previous) => ({ ...previous, [key]: next }))
  }
  return [entries, update]
}

// 회원정보: users/{uid}(이름·휴대전화·주소) + memberExtras/{uid}(일반전화·추가정보)
function useMemberRecord(uid) {
  const [record, setRecord] = useState({ uid: null })
  useEffect(() => {
    if (!uid) return
    let active = true
    // 저장 직후 화면에서 넣어 준 최신 값(saved)은 늦게 끝난 조회 결과로 덮어쓰지 않음
    const apply = next => setRecord(previous => (previous.uid === uid && previous.saved ? previous : next))
    Promise.all([loadMemberProfile(uid), loadMemberExtra(uid)]).then(
      ([profile, extra]) => { if (active) apply({ uid, status: 'ready', profile, extra }) },
      () => { if (active) apply({ uid, status: 'error', profile: null, extra: null }) },
    )
    return () => { active = false }
  }, [uid])
  const current = uid && record.uid === uid ? record : { uid, status: uid ? 'loading' : 'none', profile: null, extra: null }
  const update = next => setRecord(previous => {
    const target = next.uid ?? uid
    const base = previous.uid === target ? previous : { profile: null, extra: null }
    return { ...base, ...next, uid: target, status: 'ready', saved: true }
  })
  return [current, update]
}

const guestSessionKey = 'kwangjuyo-guest-lookup'
function readGuestSession() {
  try { return sessionStorage.getItem(guestSessionKey) || null } catch { return null }
}

export function AccountProvider({ children }) {
  const [firebaseSession, setFirebaseSession] = useState({ ready: !auth, user: null })
  const [carts, setCarts] = useState({})
  const [language, setLanguage] = useState(readLanguage)
  // 비회원 배송조회 상태: 조회를 마친 주문번호를 이 탭(sessionStorage)에만 보관
  // → 조회 화면 새로고침은 유지, 다른 화면으로 나가면 아래에서 끊음
  const [guestOrderId, setGuestOrderIdState] = useState(readGuestSession)
  const setGuestOrderId = id => {
    try { if (id) sessionStorage.setItem(guestSessionKey, id); else sessionStorage.removeItem(guestSessionKey) } catch { /* 저장 생략 */ }
    setGuestOrderIdState(id || null)
  }
  // 비회원 배송조회는 조회 화면에 있는 동안만 유지: 다른 화면으로 넘어가면 바로 연결을 끊고
  // 다시 보려면 로그인 > 비회원 배송조회에서 주문 정보를 다시 입력
  const { pathname } = useLocation()
  useEffect(() => {
    if (pathname === '/guest-order/view') return
    try { sessionStorage.removeItem(guestSessionKey) } catch { /* 저장 생략 */ }
    setGuestOrderIdState(null)
  }, [pathname])

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (user) => {
      setFirebaseSession({ ready: true, user })
    })
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    try {
      sessionStorage.setItem('kwangjuyo-language', language)
    } catch {
      /* 저장 설정을 사용할 수 없는 경우 */
    }
  }, [language])


  const refreshUser = () => setFirebaseSession({ ready: true, user: auth.currentUser })

  function logout() {
    if (firebaseSession.user) return signOut(auth)
  }

  // 테스트 계정도 일반 회원과 같은 Firebase 회원 (예시 데이터 없이 빈 상태에서 시작)
  const isDemoUser = false
  const user = firebaseSession.user
  const ready = firebaseSession.ready
  // 회원 로그인하면 비회원 조회 상태는 끝냄
  useEffect(() => {
    if (!user) return
    try { sessionStorage.removeItem(guestSessionKey) } catch { /* 저장 생략 */ }
    setGuestOrderIdState(null)
  }, [user])

  const [member, setMember] = useMemberRecord(firebaseSession.user?.uid ?? null)

  // Firestore users 문서가 없는 회원(구글 가입 등) → 회원정보 → 배송지 순서로 입력 안내
  const needsProfile = Boolean(firebaseSession.user)
    && member.status === 'ready' && !canSaveMemberProfile(member.profile)
  const onboarding = needsProfile ? (member.profile?.phone ? 'address' : 'profile') : null

  // 지금 로그인한 계정의 장바구니
  const cartKey = cartKeyFor(ready ? user?.uid : null)
  const cartInitial = {}
  const cart = carts[cartKey] ?? readCart(cartKey, cartInitial)
  function setCart(update) {
    setCarts(previous => {
      const current = previous[cartKey] ?? readCart(cartKey, cartInitial)
      return { ...previous, [cartKey]: typeof update === 'function' ? update(current) : update }
    })
  }
  // 비회원 때 담은 장바구니는 로그인하면 그 회원 장바구니에 합치고 비회원 장바구니는 비움
  const signedInUid = ready ? user?.uid : null
  useEffect(() => {
    if (!signedInUid) return
    const guestKey = cartKeyFor(null)
    const guest = readCart(guestKey)
    if (!Object.keys(guest).length) return
    const memberKey = cartKeyFor(signedInUid)
    setCarts(previous => {
      const current = previous[memberKey] ?? readCart(memberKey)
      const merged = { ...current }
      for (const [id, quantity] of Object.entries(guest)) merged[id] = Math.min(99, (merged[id] || 0) + quantity)
      return { ...previous, [memberKey]: merged, [guestKey]: {} }
    })
    try { localStorage.removeItem(guestKey) } catch { /* 저장소를 사용할 수 없는 경우 */ }
  }, [signedInUid])

  const changedCart = carts[cartKey]
  useEffect(() => {
    if (!changedCart) return
    try {
      localStorage.setItem(cartKey, JSON.stringify({ cart: changedCart, expires: Date.now() + cartLifetime }))
    } catch {
      /* 현재 장바구니 유지 */
    }
  }, [cartKey, changedCart])

  // 위시리스트 · 최근 본 상품은 계정별로 저장 (상품 상세에서 찜하거나 본 상품)
  const [wishlist, updateWishlist] = useAccountActivity(user && 'kwangjuyo-wishlist-' + user.uid, [], false, knownKeys)
  const setWishlist = next => updateWishlist(current => (typeof next === 'function' ? next(current) : next))
  const [recentProducts, setRecentProducts] = useAccountActivity(
    user && 'kwangjuyo-recent-' + user.uid,
    [],
    false,
    knownKeys,
  )
  // 게시글(사진 포함)은 저장 실패 시 알 수 있도록 strict
  const [posts, setPosts] = useAccountActivity(user && 'kwangjuyo-posts-' + user.uid, [], true)
  const [addresses, setAddresses] = useAccountActivity(
    user && 'kwangjuyo-addresses-' + user.uid,
    [], // 회원가입 때 입력한 주소는 회원정보(기본정보)에만 저장 · 배송지 관리에는 직접 추가한 배송지만
    false,
    list => list.filter(address => !sampleAddressIds.has(address.id)),
  )
  const [orders, setOrders] = useAccountActivity(
    user && 'kwangjuyo-orders-' + user.uid,
    [],
    true,
    list => list.filter(order => !sampleOrderIds.has(order.id)),
  )
  // 테스트 계정: 시연용 주문 내역(3월 · 7월, 반품·취소·교환 완료 등)으로 한 번만 정리
  useEffect(() => {
    if (!user || user.email?.toLowerCase() !== testAccount.email || !orders.length) return
    const flag = testOrdersVersion + user.uid
    try {
      if (localStorage.getItem(flag)) return
      localStorage.setItem(flag, '1')
    } catch {
      return
    }
    setOrders(list => reshapeTestOrders(list))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, orders.length])
  function addOrder(order) {
    if (!user) throw new Error('로그인 상태를 확인해 주세요.')
    setOrders(items => [order, ...items.filter(item => item.id !== order.id)])
  }
  // 배송 전(입금 전 · 결제 완료 · 배송 준비 중) 주문은 바로 취소 → 사용한 쿠폰·적립금은 다시 사용 가능
  function cancelOrder(id) {
    const date = todayKST()
    setOrders(items => items.map(item => (item.id === id ? { ...item, status: '주문취소 중', cancelled: true, cancelledAt: date } : item)))
  }
  // 배송취소·교환·반품 신청: 주문 상태를 'OO 요청 중'으로 바꾸고 신청 내용을 주문에 함께 저장
  function requestOrder(id, type, reason) {
    const date = todayKST()
    setOrders(items => items.map(item => (item.id === id && !item.request
      ? { ...item, request: { type, reason, date, previousStatus: item.status }, status: `${type} 요청 중` }
      : item)))
  }
  const recordProductView = (id) =>
    setRecentProducts((items) => [id, ...items.filter((item) => item !== id)])

  return (
    <AccountContext.Provider
      value={{
        user,
        ready,
        firebaseConfigured: Boolean(auth),
        isDemoUser,
        logout,
        member,
        setMember,
        onboarding,
        orders,
        addOrder,
        cancelOrder,
        requestOrder,
        addresses,
        setAddresses,
        cart,
        setCart,
        wishlist,
        setWishlist,
        recentProducts,
        setRecentProducts,
        recordProductView,
        posts,
        setPosts,
        language,
        setLanguage,
        refreshUser,
        guestOrderId,
        setGuestOrderId,
      }}
    >
      {children}
    </AccountContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAccount = () => useContext(AccountContext)

export function MemberLayout() {
  const { user } = useAccount()
  return <MemberSession key={user.uid} />
}

const onboardingPaths = { profile: '/mypage/profile', address: '/mypage/addresses/new' }

// 입력 단계 중 이 주소에 머물 수 없으면 이동할 주소를 돌려줌
// eslint-disable-next-line react-refresh/only-export-components
export function onboardingRedirect(onboarding, pathname) {
  if (!onboarding) return null
  const allowed = onboarding === 'profile' ? [onboardingPaths.profile] : Object.values(onboardingPaths)
  return allowed.includes(pathname) ? null : onboardingPaths[onboarding]
}

function MemberSession() {
  const { addresses, setAddresses, member, onboarding, orders, requestOrder } = useAccount()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // 요청 내역 = 신청이 저장된 주문 (새로고침해도 유지)
  const requests = orders.filter(order => order.request).map(order => ({
    id: `${order.id}-${order.request.type}`, order, type: order.request.type, reason: order.request.reason,
    status: order.request.done ? order.status : `${order.request.type} 요청 접수 중`, date: order.request.date,
  }))

  function onRequest(order, type, reason) {
    requestOrder(order.id, type, reason)
    navigate('/mypage/requests')
  }

  if (member.status === 'loading') {
    return (
      <main className="account-page account-page--notice" aria-busy="true">
        <h1>마이페이지</h1>
        <p role="status">회원정보를 확인하고 있습니다.</p>
      </main>
    )
  }
  // 회원정보 단계에서는 회원정보 페이지만, 배송지 단계에서는 회원정보·배송지 추가 페이지만 열람
  const redirect = onboardingRedirect(onboarding, pathname)
  if (redirect) return <Navigate to={redirect} replace />

  return <Outlet context={{ addresses, setAddresses, requests, onRequest }} />
}
