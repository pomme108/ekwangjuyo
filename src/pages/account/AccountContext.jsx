import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '../../firebase/firebase'
import { products, starterCart, starterAddresses } from '../../service/sampleData'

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
  } catch { /* The demo session still works in memory. */ }
}

const starterWishlist = products.map(({ id }) => id)

const cartKey = 'kwangjuyo-example-cart'
const cartLifetime = 7 * 24 * 60 * 60 * 1000

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey))
    if (!saved?.cart || saved.expires <= Date.now()) return starterCart
    return Object.fromEntries(products.flatMap(({ id }) => {
      const quantity = saved.cart[id]
      return Number.isInteger(quantity) && quantity >= 1 && quantity <= 99 ? [[id, quantity]] : []
    }))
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

function useAccountActivity(key, initial = []) {
  const [fallback, setFallback] = useState({})
  let entries = fallback[key] ?? initial
  if (key && !(key in fallback)) {
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (Array.isArray(value)) entries = value
    } catch { /* Use an empty history if storage is unavailable. */ }
  }
  function update(transform) {
    if (!key) return
    const next = transform(entries)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* Keep the current session history. */ }
    setFallback(previous => ({ ...previous, [key]: next }))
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
    return onAuthStateChanged(auth, user => {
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
    try { sessionStorage.setItem('kwangjuyo-language', language) } catch { /* Storage may be disabled. */ }
  }, [language])

  useEffect(() => {
    try {
      localStorage.setItem(cartKey, JSON.stringify({ cart, expires: Date.now() + cartLifetime }))
    } catch { /* The cart stays available for the current session. */ }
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
  const [addresses, setAddresses] = useAccountActivity(user && 'kwangjuyo-addresses-' + user.uid, starterAddresses)
  const recordProductView = id => setRecentProducts(items => [id, ...items.filter(item => item !== id)].slice(0, 20))

  return <AccountContext.Provider value={{
    user, ready, firebaseConfigured: Boolean(auth), isDemoUser, loginDemo, logout,
    addresses, setAddresses, cart, setCart, wishlist, setWishlist, recentProducts, recordProductView, posts, setPosts, language, setLanguage, refreshUser,
  }}>
    {children}
  </AccountContext.Provider>
}

export const useAccount = () => useContext(AccountContext)
