import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { auth } from '../../firebase/firebase'
import {
  products, starterCart, starterWishlist, starterRecentProducts, starterPosts,
  starterAddresses, starterRequests, starterMember, orders as starterOrders,
  sampleOrderIds, sampleAddressIds, homeAddress,
} from '../../service/sampleData'
import { canSaveMemberProfile, loadMemberProfile } from '../../service/memberProfile'
import { loadMemberExtra } from '../../service/memberExtra'
import { clearRegisteredCoupons } from '../../service/coupons'

const AccountContext = createContext(null)
const demoSessionKey = 'kwangjuyo-demo-login'
const demoUser = {
  uid: 'local-demo-test',
  displayName: 'test',
  email: '',
}

function readDemoLogin() {
  try {
    return sessionStorage.getItem(demoSessionKey) === 'yes'
  } catch {
    return false
  }
}

function storeDemoLogin(signedIn) {
  try {
    if (signedIn) sessionStorage.setItem(demoSessionKey, 'yes')
    else sessionStorage.removeItem(demoSessionKey)
  } catch {
    /* 저장 실패 시 현재 로그인 상태 유지 */
  }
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

// 기본 장바구니는 비어 있음 (테스트 계정만 예시 상품으로 시작)
function readCart(key, initial = {}) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (!saved?.cart || saved.expires <= Date.now()) return initial
    return Object.fromEntries(
      products.flatMap(({ id }) => {
        const quantity = saved.cart[id]
        return Number.isInteger(quantity) && quantity >= 1 && quantity <= 99 ? [[id, quantity]] : []
      }),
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

export function AccountProvider({ children }) {
  const [firebaseSession, setFirebaseSession] = useState({ ready: !auth, user: null })
  const [demoSignedIn, setDemoSignedIn] = useState(readDemoLogin)
  const lastFirebaseUid = useRef(null)
  const [wishlist, setWishlist] = useState(() => (readDemoLogin() ? starterWishlist : []))
  const [carts, setCarts] = useState({})
  const [language, setLanguage] = useState(readLanguage)
  const [demoMember, setDemoMember] = useState(starterMember)

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (user) => {
      const uid = user?.uid ?? null
      if (uid && lastFirebaseUid.current !== uid) setWishlist([])
      lastFirebaseUid.current = uid
      if (user) {
        storeDemoLogin(false)
        setDemoSignedIn(false)
      }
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

  function loginDemo() {
    setWishlist(starterWishlist)
    setDemoMember(starterMember)
    clearRegisteredCoupons(demoUser.uid) // 테스트 계정은 쿠폰 미등록 상태로 시작
    storeDemoLogin(true)
    setDemoSignedIn(true)
  }

  function logout() {
    if (isDemoUser) {
      // 테스트 계정의 예시 상태가 다음 방문자에게 남지 않도록 비움
      setWishlist([])
      clearRegisteredCoupons(demoUser.uid)
      const key = cartKeyFor(demoUser.uid)
      try {
        localStorage.removeItem(key)
      } catch {
        /* 저장소를 사용할 수 없는 경우 */
      }
      setCarts(previous => {
        const next = { ...previous }
        delete next[key]
        return next
      })
    }
    storeDemoLogin(false)
    setDemoSignedIn(false)
    if (firebaseSession.user) return signOut(auth)
  }

  const isDemoUser = !firebaseSession.user && demoSignedIn
  const user = isDemoUser ? demoUser : firebaseSession.user
  const ready = firebaseSession.ready || isDemoUser

  const [firebaseMember, setFirebaseMember] = useMemberRecord(firebaseSession.user?.uid ?? null)
  const member = isDemoUser ? { uid: demoUser.uid, status: 'ready', ...demoMember } : firebaseMember
  const setMember = isDemoUser ? next => setDemoMember(current => ({ ...current, ...next })) : setFirebaseMember

  // Firestore users 문서가 없는 회원(구글 가입 등) → 회원정보 → 배송지 순서로 입력 안내
  const needsProfile = !isDemoUser && Boolean(firebaseSession.user)
    && member.status === 'ready' && !canSaveMemberProfile(member.profile)
  const onboarding = needsProfile ? (member.profile?.phone ? 'address' : 'profile') : null

  // 지금 로그인한 계정의 장바구니
  const cartKey = cartKeyFor(ready ? user?.uid : null)
  const cartInitial = isDemoUser ? starterCart : {}
  const cart = carts[cartKey] ?? readCart(cartKey, cartInitial)
  function setCart(update) {
    setCarts(previous => {
      const current = previous[cartKey] ?? readCart(cartKey, cartInitial)
      return { ...previous, [cartKey]: typeof update === 'function' ? update(current) : update }
    })
  }
  const changedCart = carts[cartKey]
  useEffect(() => {
    if (!changedCart) return
    try {
      localStorage.setItem(cartKey, JSON.stringify({ cart: changedCart, expires: Date.now() + cartLifetime }))
    } catch {
      /* 현재 장바구니 유지 */
    }
  }, [cartKey, changedCart])

  const sample = (value) => (isDemoUser ? value : [])
  const home = homeAddress(member.profile)
  const [recentProducts, setRecentProducts] = useAccountActivity(
    user && 'kwangjuyo-recent-' + user.uid,
    sample(starterRecentProducts),
  )
  const [posts, setPosts] = useAccountActivity(user && 'kwangjuyo-posts-' + user.uid, sample(starterPosts))
  const [addresses, setAddresses] = useAccountActivity(
    user && 'kwangjuyo-addresses-' + user.uid,
    isDemoUser ? starterAddresses : home ? [home] : [],
    false,
    list => (isDemoUser ? list : list.filter(address => !sampleAddressIds.has(address.id))),
  )
  const [orders, setOrders] = useAccountActivity(
    user && 'kwangjuyo-orders-' + user.uid,
    sample(starterOrders),
    true,
    list => (isDemoUser ? list : list.filter(order => !sampleOrderIds.has(order.id))),
  )
  function addOrder(order) {
    if (!user) throw new Error('로그인 상태를 확인해 주세요.')
    setOrders(items => [order, ...items.filter(item => item.id !== order.id)])
  }
  // 배송 전(입금 전 · 결제 완료 · 배송 준비 중) 주문은 바로 취소 → 사용한 쿠폰·적립금은 다시 사용 가능
  function cancelOrder(id) {
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()).replaceAll('-', '.')
    setOrders(items => items.map(item => (item.id === id ? { ...item, status: '주문취소 중', cancelled: true, cancelledAt: date } : item)))
  }
  const recordProductView = (id) =>
    setRecentProducts((items) => [id, ...items.filter((item) => item !== id)].slice(0, 20))

  return (
    <AccountContext.Provider
      value={{
        user,
        ready,
        firebaseConfigured: Boolean(auth),
        isDemoUser,
        loginDemo,
        logout,
        member,
        setMember,
        onboarding,
        orders,
        addOrder,
        cancelOrder,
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
  const { addresses, setAddresses, isDemoUser, member, onboarding } = useAccount()
  const [requests, setRequests] = useState(() => (isDemoUser ? starterRequests : []))
  const navigate = useNavigate()
  const { pathname } = useLocation()

  function onRequest(order, type, reason) {
    setRequests((list) => {
      const id = `${order.id}-${type}`
      return list.some((entry) => entry.order.id === order.id && entry.type === type)
        ? list
        : [{ id, order, type, reason, status: `${type} 요청 접수 중` }, ...list]
    })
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
