import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { Outlet, useNavigate } from 'react-router-dom'
import { auth } from '../../firebase/firebase'
import { products, starterCart, starterAddresses, starterRequests, orders as starterOrders } from '../../service/sampleData'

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

const starterWishlist = products.map(({ id }) => id)

const cartKey = 'kwangjuyo-example-cart'
const cartLifetime = 7 * 24 * 60 * 60 * 1000

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey))
    if (!saved?.cart || saved.expires <= Date.now()) return starterCart
    return Object.fromEntries(
      products.flatMap(({ id }) => {
        const quantity = saved.cart[id]
        return Number.isInteger(quantity) && quantity >= 1 && quantity <= 99 ? [[id, quantity]] : []
      }),
    )
  } catch {
    return starterCart
  }
}

function readLanguage() {
  try {
    return sessionStorage.getItem('kwangjuyo-language') === 'en' ? 'en' : 'ko'
  } catch {
    return 'ko'
  }
}

function useAccountActivity(key, initial = [], strict = false) {
  const [fallback, setFallback] = useState({})
  let entries = fallback[key] ?? initial
  if (key && !(key in fallback)) {
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (Array.isArray(value)) entries = value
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

export function AccountProvider({ children }) {
  const [firebaseSession, setFirebaseSession] = useState({ ready: !auth, user: null })
  const [demoSignedIn, setDemoSignedIn] = useState(readDemoLogin)
  const lastFirebaseUid = useRef(null)
  const [wishlist, setWishlist] = useState(starterWishlist)
  const [cart, setCart] = useState(readCart)
  const [language, setLanguage] = useState(readLanguage)

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (user) => {
      const uid = user?.uid ?? null
      if (uid && lastFirebaseUid.current !== uid) setWishlist(starterWishlist)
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

  useEffect(() => {
    try {
      localStorage.setItem(cartKey, JSON.stringify({ cart, expires: Date.now() + cartLifetime }))
    } catch {
      /* 현재 장바구니 유지 */
    }
  }, [cart])

  const refreshUser = () => setFirebaseSession({ ready: true, user: auth.currentUser })

  function loginDemo() {
    setWishlist(starterWishlist)
    storeDemoLogin(true)
    setDemoSignedIn(true)
  }

  function logout() {
    storeDemoLogin(false)
    setDemoSignedIn(false)
    if (firebaseSession.user) return signOut(auth)
  }

  const isDemoUser = !firebaseSession.user && demoSignedIn
  const user = isDemoUser ? demoUser : firebaseSession.user
  const ready = firebaseSession.ready || isDemoUser
  const [recentProducts, setRecentProducts] = useAccountActivity(user && 'kwangjuyo-recent-' + user.uid)
  const [posts, setPosts] = useAccountActivity(user && 'kwangjuyo-posts-' + user.uid)
  const [addresses, setAddresses] = useAccountActivity(
    user && 'kwangjuyo-addresses-' + user.uid,
    starterAddresses,
  )
  const [orders, setOrders] = useAccountActivity(user && 'kwangjuyo-orders-' + user.uid, starterOrders, true)
  function addOrder(order) {
    if (!user) throw new Error('로그인 상태를 확인해 주세요.')
    setOrders(items => [order, ...items.filter(item => item.id !== order.id)])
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
        orders,
        addOrder,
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

function MemberSession() {
  const { addresses, setAddresses } = useAccount()
  const [profile, setProfile] = useState({ phone: '', smsOptIn: false, emailOptIn: false })
  const [requests, setRequests] = useState(starterRequests)
  const navigate = useNavigate()

  function onRequest(order, type, reason) {
    setRequests((list) => {
      const id = `${order.id}-${type}`
      return list.some((entry) => entry.order.id === order.id && entry.type === type)
        ? list
        : [{ id, order, type, reason, status: `${type} 요청 접수 중` }, ...list]
    })
    navigate('/mypage/requests')
  }

  return <Outlet context={{ addresses, setAddresses, profile, setProfile, requests, onRequest }} />
}
